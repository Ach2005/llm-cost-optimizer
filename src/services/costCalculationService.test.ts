
import { describe, expect, it } from 'vitest'
import type { Model } from '../types/model'
import type { WorkloadLine } from '../types/workload'
import {
  calculateTotalWorkloadCost,
  calculateWorkloadCost,
} from './costCalculationService'

const testModel: Model = {
  id: 'test-model',
  name: 'Test Model',
  provider: 'openai',
  apiModelId: 'test-model',
  catalogueTier: 'mid-tier',
  pricing: {
    inputPerMillion: 2,
    outputPerMillion: 8,
  },
  contextWindowTokens: 100000,
  pricingSourceUrl: 'https://example.com/test-pricing',
  pricingCheckedAt: '2026-12-18',
  pricingVerified: true,
}

function createWorkload(
  overrides: Partial<WorkloadLine> = {},
): WorkloadLine {
  return {
    id: 'workload-1',
    provider: 'openai',
    modelId: 'test-model',
    modelName: 'Test Model',
    monthlyRequests: 1000,
    avgInputTokens: 1000,
    avgOutputTokens: 500,
    taskType: 'chat',
    qualityRequirement: 'good-enough',
    repeatedPrefixShare: 0,
    cacheHitShare: 0,
    cacheWriteShare: 0,
    batchEligibleShare: 0,
    ...overrides,
  }
}

describe('calculateWorkloadCost', () => {
  it('calculates input token cost correctly', () => {
    const result = calculateWorkloadCost(
      createWorkload(),
      testModel,
    )

    expect(result.inputCost).toBe(2)
  })

  it('calculates output token cost correctly', () => {
    const result = calculateWorkloadCost(
      createWorkload(),
      testModel,
    )

    expect(result.outputCost).toBe(4)
  })

  it('calculates total workload cost correctly', () => {
    const result = calculateWorkloadCost(
      createWorkload(),
      testModel,
    )

    expect(result.totalCost).toBe(6)
  })

  it('calculates monthly input and output token volumes', () => {
    const result = calculateWorkloadCost(
      createWorkload(),
      testModel,
    )

    expect(result.monthlyInputTokens).toBe(1_000_000)
    expect(result.monthlyOutputTokens).toBe(500_000)
  })

  it('rejects negative workload values', () => {
    const workload = createWorkload({
      monthlyRequests: -100,
    })

    expect(() =>
      calculateWorkloadCost(workload, testModel),
    ).toThrow(/Invalid token volume or request count/)
  })

  it('rejects unverified model pricing', () => {
    const unverifiedModel: Model = {
      ...testModel,
      pricingVerified: false,
    }

    expect(() =>
      calculateWorkloadCost(
        createWorkload(),
        unverifiedModel,
      ),
    ).toThrow(/has not been verified/)
  })

  it('rejects a model that does not match the workload', () => {
    const workload = createWorkload({
      modelId: 'different-model',
    })

    expect(() =>
      calculateWorkloadCost(workload, testModel),
    ).toThrow(/Selected model does not match/)
  })
})

describe('calculateTotalWorkloadCost', () => {
  it('calculates the total cost of multiple workloads', () => {
    const firstWorkload = createWorkload({
      id: 'workload-1',
    })

    const secondWorkload = createWorkload({
      id: 'workload-2',
      monthlyRequests: 2000,
    })

    const result = calculateTotalWorkloadCost(
      [firstWorkload, secondWorkload],
      [testModel],
    )

    expect(result.totalMonthlyCost).toBe(18)
    expect(result.breakdown).toHaveLength(2)
  })

  it('rejects a workload when its model is missing', () => {
    const workload = createWorkload({
      modelId: 'missing-model',
    })

    expect(() =>
      calculateTotalWorkloadCost(
        [workload],
        [testModel],
      ),
    ).toThrow(/was not found in the catalogue/)
  })
})
