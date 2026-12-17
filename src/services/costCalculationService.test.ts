
import { describe, expect, it } from 'vitest'
import {
  calculateTotalWorkloadCost,
  calculateWorkloadCost,
} from './costCalculationService'
import type { Model } from '../types/model'
import type { WorkloadLine } from '../types/workload'

// Test-only model with deliberately simple sample prices.
// These are NOT production catalogue prices.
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
    batchEligibleShare: 0,
    ...overrides,
  }
}

describe('calculateWorkloadCost', () => {
  it('calculates input-token cost correctly', () => {
    const workload = createWorkload()

    const result = calculateWorkloadCost(workload, testModel)

    // 1,000 requests × 1,000 input tokens = 1 million tokens.
    // 1 million × $2 per million = $2.
    expect(result.inputCost).toBe(2)
  })

  it('calculates output-token cost correctly', () => {
    const workload = createWorkload()

    const result = calculateWorkloadCost(workload, testModel)

    // 1,000 requests × 500 output tokens = 500,000 tokens.
    // 500,000 / 1 million × $8 = $4.
    expect(result.outputCost).toBe(4)
  })

  it('calculates total workload cost correctly', () => {
    const workload = createWorkload()

    const result = calculateWorkloadCost(workload, testModel)

    expect(result.totalCost).toBe(6)
  })

  it('calculates monthly token volumes correctly', () => {
    const workload = createWorkload()

    const result = calculateWorkloadCost(workload, testModel)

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

    const workload = createWorkload()

    expect(() =>
      calculateWorkloadCost(workload, unverifiedModel),
    ).toThrow(/has not been verified/)
  })

  it('rejects a model that does not match the workload', () => {
    const workload = createWorkload({
      modelId: 'another-model',
    })

    expect(() =>
      calculateWorkloadCost(workload, testModel),
    ).toThrow(/does not match workload/)
  })
})

describe('calculateTotalWorkloadCost', () => {
  it('adds the costs of multiple workloads correctly', () => {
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

    // First workload = $6.
    // Second workload = $12.
    expect(result.totalMonthlyCost).toBe(18)
    expect(result.breakdown).toHaveLength(2)
  })

  it('rejects workloads with missing models', () => {
    const workload = createWorkload({
      modelId: 'missing-model',
    })

    expect(() =>
      calculateTotalWorkloadCost([workload], [testModel]),
    ).toThrow(/was not found in the catalogue/)
  })
})
