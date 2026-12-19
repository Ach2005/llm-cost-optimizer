
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  isModelInCatalogue,
  loadWorkloads,
  saveWorkloads,
  WORKLOAD_STORAGE_KEY,
} from './workloadStorageService.ts'
import type { WorkloadLine } from '../types/workload'

const storage = new Map<string, string>()

const mockLocalStorage = {
  getItem: (key: string) => storage.get(key) ?? null,
  setItem: (key: string, value: string) => storage.set(key, value),
  removeItem: (key: string) => storage.delete(key),
  clear: () => storage.clear(),
}

const legacyWorkload: WorkloadLine = {
  id: 'legacy-1',
  provider: 'deepseek',
  modelId: 'deepseek-chat',
  modelName: 'DeepSeek Chat',
  monthlyRequests: 20000,
  avgInputTokens: 1000,
  avgOutputTokens: 500,
  taskType: 'code-generation',
  qualityRequirement: 'good-enough',
  repeatedPrefixShare: 0,
  cacheHitShare: 0,
  cacheWriteShare: 0,
  batchEligibleShare: 0,
}

const currentWorkload: WorkloadLine = {
  id: 'current-1',
  provider: 'google',
  modelId: 'gemini-3.5-flash-lite',
  modelName: 'Gemini 3.5 Flash-Lite',
  monthlyRequests: 10000,
  avgInputTokens: 1000,
  avgOutputTokens: 300,
  taskType: 'chat',
  qualityRequirement: 'good-enough',
  repeatedPrefixShare: 0,
  cacheHitShare: 0,
  cacheWriteShare: 0,
  batchEligibleShare: 0.3,
}

describe('workloadStorageService', () => {
  beforeEach(() => {
    storage.clear()
    vi.stubGlobal('localStorage', mockLocalStorage)
  })

  it('preserves legacy workloads without changing model IDs', () => {
    mockLocalStorage.setItem(
      WORKLOAD_STORAGE_KEY,
      JSON.stringify([legacyWorkload]),
    )

    const result = loadWorkloads()

    expect(result.workloads).toHaveLength(1)
    expect(result.workloads[0].modelId).toBe('deepseek-chat')
    expect(result.workloads[0].modelName).toBe('DeepSeek Chat')
    expect(result.hasLegacyModels).toBe(true)
  })

  it('preserves usage values for legacy workloads', () => {
    mockLocalStorage.setItem(
      WORKLOAD_STORAGE_KEY,
      JSON.stringify([legacyWorkload]),
    )

    const result = loadWorkloads()
    const restored = result.workloads[0]

    expect(restored.monthlyRequests).toBe(20000)
    expect(restored.avgInputTokens).toBe(1000)
    expect(restored.avgOutputTokens).toBe(500)
    expect(restored.taskType).toBe('code-generation')
  })

  it('recognizes current catalogue models', () => {
    expect(isModelInCatalogue('gemini-3.5-flash-lite')).toBe(true)
    expect(isModelInCatalogue('deepseek-chat')).toBe(false)
  })

  it('does not flag current models as legacy', () => {
    mockLocalStorage.setItem(
      WORKLOAD_STORAGE_KEY,
      JSON.stringify([currentWorkload]),
    )

    const result = loadWorkloads()

    expect(result.hasLegacyModels).toBe(false)
    expect(result.workloads).toHaveLength(1)
  })

  it('removes invalid entries but preserves valid workloads', () => {
    mockLocalStorage.setItem(
      WORKLOAD_STORAGE_KEY,
      JSON.stringify([
        currentWorkload,
        { id: 'broken-entry' },
      ]),
    )

    const result = loadWorkloads()

    expect(result.workloads).toHaveLength(1)
    expect(result.invalidEntriesRemoved).toBe(1)
    expect(result.workloads[0].id).toBe('current-1')
  })

  it('saves workloads and restores them', () => {
    saveWorkloads([currentWorkload])

    const result = loadWorkloads()

    expect(result.workloads).toHaveLength(1)
    expect(result.workloads[0]).toEqual(currentWorkload)
  })

  it('handles invalid JSON without crashing', () => {
    mockLocalStorage.setItem(
      WORKLOAD_STORAGE_KEY,
      '{invalid json',
    )

    const result = loadWorkloads()

    expect(result.workloads).toEqual([])
  })
})
