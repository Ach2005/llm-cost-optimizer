
import type { WorkloadLine } from '../types/workload'
import { MODEL_CATALOGUE } from '../data/models'

export const WORKLOAD_STORAGE_KEY = 'meterline-workloads'

export interface WorkloadLoadResult {
  workloads: WorkloadLine[]
  hasLegacyModels: boolean
  invalidEntriesRemoved: number
}

const VALID_PROVIDERS = [
  'openai',
  'anthropic',
  'google',
  'mistral',
  'deepseek',
  'groq',
  'together',
] as const

const VALID_TASKS = [
  'chat',
  'classification',
  'summarization',
  'code-generation',
  'rag',
  'agentic',
] as const

const VALID_QUALITY_REQUIREMENTS = [
  'frontier',
  'good-enough',
  'cheapest',
] as const

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isString(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function isShare(value: unknown): value is number {
  return isFiniteNumber(value) && value >= 0 && value <= 1
}

function isValidWorkload(value: unknown): value is WorkloadLine {
  if (!isRecord(value)) return false

  if (
    !isString(value.id) ||
    !isString(value.provider) ||
    !isString(value.modelId) ||
    !isString(value.modelName) ||
    !isString(value.taskType) ||
    !isString(value.qualityRequirement)
  ) {
    return false
  }

  if (
    !VALID_PROVIDERS.includes(
      value.provider as (typeof VALID_PROVIDERS)[number],
    ) ||
    !VALID_TASKS.includes(
      value.taskType as (typeof VALID_TASKS)[number],
    ) ||
    !VALID_QUALITY_REQUIREMENTS.includes(
      value.qualityRequirement as (typeof VALID_QUALITY_REQUIREMENTS)[number],
    )
  ) {
    return false
  }

  if (
    !isFiniteNumber(value.monthlyRequests) ||
    !isFiniteNumber(value.avgInputTokens) ||
    !isFiniteNumber(value.avgOutputTokens)
  ) {
    return false
  }

  if (
    value.monthlyRequests < 0 ||
    value.avgInputTokens < 0 ||
    value.avgOutputTokens < 0
  ) {
    return false
  }

  if (
    !isShare(value.repeatedPrefixShare) ||
    !isShare(value.cacheHitShare) ||
    !isShare(value.cacheWriteShare) ||
    !isShare(value.batchEligibleShare)
  ) {
    return false
  }

  if (
    value.cacheHitShare + value.cacheWriteShare >
    value.repeatedPrefixShare + 1e-9
  ) {
    return false
  }

  if (
    value.batchCacheHitOverlapShare !== undefined &&
    !isShare(value.batchCacheHitOverlapShare)
  ) {
    return false
  }

  if (
    value.batchCacheWriteOverlapShare !== undefined &&
    !isShare(value.batchCacheWriteOverlapShare)
  ) {
    return false
  }

  if (
    value.inferredFields !== undefined &&
    (!Array.isArray(value.inferredFields) ||
      !value.inferredFields.every(isString))
  ) {
    return false
  }

  return true
}

export function loadWorkloads(): WorkloadLoadResult {
  try {
    const saved = localStorage.getItem(WORKLOAD_STORAGE_KEY)

    if (!saved) {
      return {
        workloads: [],
        hasLegacyModels: false,
        invalidEntriesRemoved: 0,
      }
    }

    const parsed: unknown = JSON.parse(saved)

    if (!Array.isArray(parsed)) {
      return {
        workloads: [],
        hasLegacyModels: false,
        invalidEntriesRemoved: 0,
      }
    }

    const workloads = parsed.filter(isValidWorkload)

    const hasLegacyModels = workloads.some(
      (workload) => !isModelInCatalogue(workload.modelId),
    )

    return {
      workloads,
      hasLegacyModels,
      invalidEntriesRemoved: parsed.length - workloads.length,
    }
  } catch {
    return {
      workloads: [],
      hasLegacyModels: false,
      invalidEntriesRemoved: 0,
    }
  }
}

export function saveWorkloads(workloads: WorkloadLine[]): void {
  localStorage.setItem(
    WORKLOAD_STORAGE_KEY,
    JSON.stringify(workloads),
  )
}

export function isModelInCatalogue(modelId: string): boolean {
  return MODEL_CATALOGUE.some((model) => model.id === modelId)
}
