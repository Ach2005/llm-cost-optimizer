
import { describe, expect, it } from 'vitest'
import type { Model } from '../types/model'
import type { WorkloadLine } from '../types/workload'
import { optimizeWorkloadCost } from './optimizationService'

const testModel: Model = {
  id: 'test-model',
  name: 'Test Model',
  provider: 'openai',
  apiModelId: 'test-model',
  catalogueTier: 'mid-tier',
  pricing: {
    inputPerMillion: 2,
    outputPerMillion: 8,
    batchInputPerMillion: 1,
    batchOutputPerMillion: 4,
    batchSupported: true,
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
    batchEligibleShare: 0,
    ...overrides,
  }
}

describe('optimizeWorkloadCost', () => {
  it('returns baseline cost when no optimization is selected', () => {
    const result = optimizeWorkloadCost(
      [createWorkload()],
      [testModel],
      { useCommittedCapacity: false },
    )

    expect(result.baselineMonthlyCost).toBe(6)
    expect(result.optimizedMonthlyCost).toBe(6)
    expect(result.totalMonthlySavings).toBe(0)
  })

  it('calculates batch savings for eligible traffic', () => {
    const workload = createWorkload({
      batchEligibleShare: 0.5,
    })

    const result = optimizeWorkloadCost(
      [workload],
      [testModel],
      { useCommittedCapacity: false },
    )

    expect(result.baselineMonthlyCost).toBe(6)
    expect(result.totalBatchSavings).toBe(1.5)
    expect(result.optimizedMonthlyCost).toBe(4.5)
  })

  it('does not apply batch savings to ineligible traffic', () => {
    const workload = createWorkload({
      batchEligibleShare: 0,
    })

    const result = optimizeWorkloadCost(
      [workload],
      [testModel],
      { useCommittedCapacity: false },
    )

    expect(result.totalBatchSavings).toBe(0)
    expect(result.optimizedMonthlyCost).toBe(6)
  })

  it('applies committed capacity to the remaining cost', () => {
  const result = optimizeWorkloadCost(
    [createWorkload()],
    [testModel],
    { useCommittedCapacity: true },
  )

  expect(result.baselineMonthlyCost).toBe(6)
  expect(result.totalCommittedCapacitySavings).toBeCloseTo(1.2, 10)
  expect(result.optimizedMonthlyCost).toBeCloseTo(4.8, 10)
})

  it('does not double-count batch and committed capacity savings', () => {
    const workload = createWorkload({
      batchEligibleShare: 0.5,
    })

    const result = optimizeWorkloadCost(
      [workload],
      [testModel],
      { useCommittedCapacity: true },
    )

    // Baseline = $6.
    // Batch savings = $1.50.
    // Remaining cost = $4.50.
    // Committed capacity saves 20% of $4.50 = $0.90.
    // Final cost = $3.60.
    expect(result.totalBatchSavings).toBe(1.5)
    expect(result.costAfterBatch).toBe(4.5)
    expect(result.totalCommittedCapacitySavings).toBe(0.9)
    expect(result.optimizedMonthlyCost).toBe(3.6)
    expect(result.totalMonthlySavings).toBe(2.4)
  })

  it('rejects invalid batch eligibility shares', () => {
    const workload = createWorkload({
      batchEligibleShare: 1.5,
    })

    expect(() =>
      optimizeWorkloadCost(
        [workload],
        [testModel],
        { useCommittedCapacity: false },
      ),
    ).toThrow(/Invalid batch eligibility share/)
  })

  it('rejects batch optimization without verified batch support', () => {
    const modelWithoutBatch = {
      ...testModel,
      pricing: {
        inputPerMillion: 2,
        outputPerMillion: 8,
        batchSupported: false,
      },
    }

    const workload = createWorkload({
      batchEligibleShare: 0.5,
    })

    expect(() =>
      optimizeWorkloadCost(
        [workload],
        [modelWithoutBatch],
        { useCommittedCapacity: false },
      ),
    ).toThrow(/Batch pricing is not supported or verified/)
  })

  it('rejects an empty workload list', () => {
    expect(() =>
      optimizeWorkloadCost(
        [],
        [testModel],
        { useCommittedCapacity: false },
      ),
    ).toThrow(/At least one workload is required/)
  })
})
