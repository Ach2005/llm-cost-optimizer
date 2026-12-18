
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
    cachedInputPerMillion: 0.5,
    cacheWrite5mPerMillion: 2.5,
    cacheWrite1hPerMillion: 3,
    cacheWrite30mPerMillion: 2.5,
    cacheWrite12hPerMillion: 3,
    cachingSupported: true,
    batchInputPerMillion: 1,
    batchOutputPerMillion: 4,
    batchSupported: true,
    batchDiscountStacksWithCaching: false,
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
    batchCacheHitOverlapShare: 0,
    batchCacheWriteOverlapShare: 0,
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
    const result = optimizeWorkloadCost(
      [createWorkload({ batchEligibleShare: 0.5 })],
      [testModel],
      { useCommittedCapacity: false },
    )

    expect(result.baselineMonthlyCost).toBe(6)
    expect(result.totalBatchSavings).toBe(1.5)
    expect(result.optimizedMonthlyCost).toBe(4.5)
  })

  it('does not apply batch savings to ineligible traffic', () => {
    const result = optimizeWorkloadCost(
      [createWorkload()],
      [testModel],
      { useCommittedCapacity: false },
    )

    expect(result.totalBatchSavings).toBe(0)
    expect(result.optimizedMonthlyCost).toBe(6)
  })

  it('applies committed capacity to remaining cost', () => {
    const result = optimizeWorkloadCost(
      [createWorkload()],
      [testModel],
      { useCommittedCapacity: true },
    )

    expect(result.totalCommittedCapacitySavings)
      .toBeCloseTo(1.2, 10)
    expect(result.optimizedMonthlyCost)
      .toBeCloseTo(4.8, 10)
  })

  it('does not double-count batch and committed capacity savings', () => {
    const result = optimizeWorkloadCost(
      [createWorkload({ batchEligibleShare: 0.5 })],
      [testModel],
      { useCommittedCapacity: true },
    )

    expect(result.totalBatchSavings).toBe(1.5)
    expect(result.costAfterBatch).toBe(4.5)
    expect(result.totalCommittedCapacitySavings)
      .toBeCloseTo(0.9, 10)
    expect(result.optimizedMonthlyCost)
      .toBeCloseTo(3.6, 10)
  })

  it('rejects invalid batch eligibility shares', () => {
    expect(() =>
      optimizeWorkloadCost(
        [createWorkload({ batchEligibleShare: 1.5 })],
        [testModel],
        { useCommittedCapacity: false },
      ),
    ).toThrow(/Invalid batch eligibility share/)
  })

  it('rejects batch optimization without batch support', () => {
    const model: Model = {
      ...testModel,
      pricing: {
        inputPerMillion: 2,
        outputPerMillion: 8,
        batchSupported: false,
      },
    }

    expect(() =>
      optimizeWorkloadCost(
        [createWorkload({ batchEligibleShare: 0.5 })],
        [model],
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

  it('calculates cache-read savings', () => {
    const result = optimizeWorkloadCost(
      [createWorkload({
        repeatedPrefixShare: 0.5,
        cacheHitShare: 0.5,
      })],
      [testModel],
      { useCommittedCapacity: false },
    )

    expect(result.totalCacheReadSavings)
      .toBeCloseTo(0.75, 10)
    expect(result.optimizedMonthlyCost)
      .toBeCloseTo(5.25, 10)
  })

  it('accounts for additional cache-write cost', () => {
    const result = optimizeWorkloadCost(
      [createWorkload({
        repeatedPrefixShare: 0.5,
        cacheWriteShare: 0.5,
        cacheWriteDuration: '5m',
      })],
      [testModel],
      { useCommittedCapacity: false },
    )

    expect(result.totalCacheWriteCost)
      .toBeCloseTo(0.25, 10)
    expect(result.optimizedMonthlyCost)
      .toBeCloseTo(6.25, 10)
  })

  it('uses the selected one-hour cache-write price', () => {
    const result = optimizeWorkloadCost(
      [createWorkload({
        repeatedPrefixShare: 0.5,
        cacheWriteShare: 0.5,
        cacheWriteDuration: '1h',
      })],
      [testModel],
      { useCommittedCapacity: false },
    )

    expect(result.totalCacheWriteCost)
      .toBeCloseTo(0.5, 10)
    expect(result.optimizedMonthlyCost)
      .toBeCloseTo(6.5, 10)
  })

  it('supports OpenAI-style 30-minute cache-write pricing', () => {
    const result = optimizeWorkloadCost(
      [createWorkload({
        repeatedPrefixShare: 0.5,
        cacheWriteShare: 0.5,
        cacheWriteDuration: '30m',
      })],
      [testModel],
      { useCommittedCapacity: false },
    )

    expect(result.totalCacheWriteCost)
      .toBeCloseTo(0.25, 10)
  })

  it('supports OpenAI-style 12-hour cache-write pricing', () => {
    const result = optimizeWorkloadCost(
      [createWorkload({
        repeatedPrefixShare: 0.5,
        cacheWriteShare: 0.5,
        cacheWriteDuration: '12h',
      })],
      [testModel],
      { useCommittedCapacity: false },
    )

    expect(result.totalCacheWriteCost)
      .toBeCloseTo(0.5, 10)
  })

  it('rejects caching when the model does not support it', () => {
    const model: Model = {
      ...testModel,
      pricing: {
        inputPerMillion: 2,
        outputPerMillion: 8,
        cachingSupported: false,
      },
    }

    expect(() =>
      optimizeWorkloadCost(
        [createWorkload({
          repeatedPrefixShare: 0.5,
          cacheHitShare: 0.5,
        })],
        [model],
        { useCommittedCapacity: false },
      ),
    ).toThrow(/Caching is not supported or verified/)
  })

  it('rejects cache shares greater than repeated prefix share', () => {
    expect(() =>
      optimizeWorkloadCost(
        [createWorkload({
          repeatedPrefixShare: 0.2,
          cacheHitShare: 0.3,
        })],
        [testModel],
        { useCommittedCapacity: false },
      ),
    ).toThrow(/cannot exceed the repeated prefix share/)
  })

  it('excludes overlapping batch/cache hits when discounts cannot stack', () => {
    const result = optimizeWorkloadCost(
      [createWorkload({
        repeatedPrefixShare: 0.5,
        batchEligibleShare: 0.5,
        cacheHitShare: 0.5,
        batchCacheHitOverlapShare: 0.25,
      })],
      [testModel],
      { useCommittedCapacity: false },
    )

    expect(result.totalBatchSavings).toBeCloseTo(1.5, 10)
    expect(result.totalCacheReadSavings)
      .toBeCloseTo(0.375, 10)
    expect(result.optimizedMonthlyCost)
      .toBeCloseTo(4.125, 10)
  })

  it('rejects batch/cache hit overlap greater than cache-hit share', () => {
    expect(() =>
      optimizeWorkloadCost(
        [createWorkload({
          repeatedPrefixShare: 0.8,
          cacheHitShare: 0.5,
          batchEligibleShare: 0.6,
          batchCacheHitOverlapShare: 0.6,
        })],
        [testModel],
        { useCommittedCapacity: false },
      ),
    ).toThrow(/overlap cannot exceed the cache hit share/)
  })

  it('rejects batch/cache write overlap greater than cache-write share', () => {
    expect(() =>
      optimizeWorkloadCost(
        [createWorkload({
          repeatedPrefixShare: 0.8,
          cacheWriteShare: 0.4,
          batchEligibleShare: 0.5,
          batchCacheWriteOverlapShare: 0.5,
        })],
        [testModel],
        { useCommittedCapacity: false },
      ),
    ).toThrow(/overlap cannot exceed the cache write share/)
  })

  it('requires cache-write duration when cache writes are used', () => {
    expect(() =>
      optimizeWorkloadCost(
        [createWorkload({
          repeatedPrefixShare: 0.5,
          cacheWriteShare: 0.5,
        })],
        [testModel],
        { useCommittedCapacity: false },
      ),
    ).toThrow(/Cache write duration is required/)
  })

  it('rejects missing cache-read pricing', () => {
    const model: Model = {
      ...testModel,
      pricing: {
        inputPerMillion: 2,
        outputPerMillion: 8,
        cachingSupported: true,
      },
    }

    expect(() =>
      optimizeWorkloadCost(
        [createWorkload({
          repeatedPrefixShare: 0.5,
          cacheHitShare: 0.5,
        })],
        [model],
        { useCommittedCapacity: false },
      ),
    ).toThrow(/Verified cache-read pricing is missing/)
  })

  it('rejects cache-read prices above standard input price', () => {
    const model: Model = {
      ...testModel,
      pricing: {
        ...testModel.pricing,
        cacheReadPerMillion: 3,
      },
    }

    expect(() =>
      optimizeWorkloadCost(
        [createWorkload({
          repeatedPrefixShare: 0.5,
          cacheHitShare: 0.5,
        })],
        [model],
        { useCommittedCapacity: false },
      ),
    ).toThrow(/cache-read pricing is missing or invalid/)
  })
})
