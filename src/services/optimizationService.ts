
import type { Model } from '../types/model'
import type {
  CacheWriteDuration,
  WorkloadLine,
} from '../types/workload'
import { calculateWorkloadCost } from './costCalculationService'

export interface OptimizationOptions {
  useCommittedCapacity: boolean
}

export interface OptimizedWorkloadBreakdown {
  workloadId: string
  modelId: string
  modelName: string

  baselineCost: number

  batchSavings: number
  costAfterBatch: number

  cacheReadSavings: number
  cacheWriteCost: number
  cacheSavings: number
  costAfterCaching: number

  committedCapacitySavings: number
  optimizedCost: number
}

export interface OptimizationResult {
  currency: 'USD'

  baselineMonthlyCost: number

  totalBatchSavings: number
  costAfterBatch: number

  totalCacheReadSavings: number
  totalCacheWriteCost: number
  totalCacheSavings: number
  costAfterCaching: number

  totalCommittedCapacitySavings: number
  optimizedMonthlyCost: number

  totalMonthlySavings: number
  monthlySavingsPercentage: number
  annualSavings: number

  committedCapacityApplied: boolean

  breakdown: OptimizedWorkloadBreakdown[]
}

function validateShare(
  share: number,
  fieldName: string,
  workloadId: string,
): void {
  if (
    !Number.isFinite(share) ||
    share < 0 ||
    share > 1
  ) {
    throw new Error(
      `Invalid ${fieldName} in workload ${workloadId}. Expected a value between 0 and 1.`,
    )
  }
}

function validateOptimizationShares(
  workload: WorkloadLine,
): void {
  const hitOverlap =
    workload.batchCacheHitOverlapShare ?? 0

  const writeOverlap =
    workload.batchCacheWriteOverlapShare ?? 0

  validateShare(
    workload.batchEligibleShare,
    'batch eligibility share',
    workload.id,
  )

  validateShare(
    workload.repeatedPrefixShare,
    'repeated prefix share',
    workload.id,
  )

  validateShare(
    workload.cacheHitShare,
    'cache hit share',
    workload.id,
  )

  validateShare(
    workload.cacheWriteShare,
    'cache write share',
    workload.id,
  )

  validateShare(
    hitOverlap,
    'batch/cache hit overlap share',
    workload.id,
  )

  validateShare(
    writeOverlap,
    'batch/cache write overlap share',
    workload.id,
  )

  if (
    workload.cacheHitShare + workload.cacheWriteShare >
    workload.repeatedPrefixShare + 1e-10
  ) {
    throw new Error(
      `Cache hit and write shares cannot exceed the repeated prefix share in workload ${workload.id}.`,
    )
  }

  if (hitOverlap > workload.cacheHitShare + 1e-10) {
    throw new Error(
      `Batch/cache hit overlap cannot exceed the cache hit share in workload ${workload.id}.`,
    )
  }

  if (writeOverlap > workload.cacheWriteShare + 1e-10) {
    throw new Error(
      `Batch/cache write overlap cannot exceed the cache write share in workload ${workload.id}.`,
    )
  }

  if (
    hitOverlap + writeOverlap >
    workload.batchEligibleShare + 1e-10
  ) {
    throw new Error(
      `Total batch/cache overlap cannot exceed the batch-eligible share in workload ${workload.id}.`,
    )
  }
}

function calculateBatchSavings(
  workload: WorkloadLine,
  model: Model,
): number {
  const eligibleShare = workload.batchEligibleShare

  if (eligibleShare === 0) {
    return 0
  }

  if (model.pricing.batchSupported !== true) {
    throw new Error(
      `Batch pricing is not supported or verified for ${model.name}.`,
    )
  }

  const batchInputPrice =
    model.pricing.batchInputPerMillion

  const batchOutputPrice =
    model.pricing.batchOutputPerMillion

  if (
    batchInputPrice === undefined ||
    batchOutputPrice === undefined ||
    !Number.isFinite(batchInputPrice) ||
    !Number.isFinite(batchOutputPrice) ||
    batchInputPrice < 0 ||
    batchOutputPrice < 0
  ) {
    throw new Error(
      `Valid batch input and output prices are missing for ${model.name}.`,
    )
  }

  const monthlyInputTokens =
    workload.monthlyRequests * workload.avgInputTokens

  const monthlyOutputTokens =
    workload.monthlyRequests * workload.avgOutputTokens

  const batchInputTokens =
    monthlyInputTokens * eligibleShare

  const batchOutputTokens =
    monthlyOutputTokens * eligibleShare

  const standardCost =
    (batchInputTokens / 1_000_000) *
      model.pricing.inputPerMillion +
    (batchOutputTokens / 1_000_000) *
      model.pricing.outputPerMillion

  const batchCost =
    (batchInputTokens / 1_000_000) *
      batchInputPrice +
    (batchOutputTokens / 1_000_000) *
      batchOutputPrice

  return standardCost - batchCost
}

function getCacheWritePrice(
  model: Model,
  duration: CacheWriteDuration,
): number {
  const prices: Record<CacheWriteDuration, number | undefined> = {
    '5m': model.pricing.cacheWrite5mPerMillion,
    '1h': model.pricing.cacheWrite1hPerMillion,
    '30m': model.pricing.cacheWrite30mPerMillion,
    '12h': model.pricing.cacheWrite12hPerMillion,
  }

  const price = prices[duration]

  if (
    price === undefined ||
    !Number.isFinite(price) ||
    price < 0
  ) {
    throw new Error(
      `Verified ${duration} cache-write pricing is missing for ${model.name}.`,
    )
  }

  return price
}

function calculateCacheCosts(
  workload: WorkloadLine,
  model: Model,
  batchStacksWithCaching: boolean,
): {
  cacheReadSavings: number
  cacheWriteCost: number
} {
  const cacheHitShare = workload.cacheHitShare
  const cacheWriteShare = workload.cacheWriteShare

  if (
    cacheHitShare === 0 &&
    cacheWriteShare === 0
  ) {
    return {
      cacheReadSavings: 0,
      cacheWriteCost: 0,
    }
  }

  if (model.pricing.cachingSupported !== true) {
    throw new Error(
      `Caching is not supported or verified for ${model.name}.`,
    )
  }

  // If discounts stack, cache applies to all cache-eligible
  // traffic. Otherwise, batch takes priority for overlapping traffic.
  const hitOverlap = batchStacksWithCaching
    ? 0
    : workload.batchCacheHitOverlapShare ?? 0

  const writeOverlap = batchStacksWithCaching
    ? 0
    : workload.batchCacheWriteOverlapShare ?? 0

  const effectiveCacheHitShare =
    cacheHitShare - hitOverlap

  const effectiveCacheWriteShare =
    cacheWriteShare - writeOverlap

  const cacheReadPrice =
    model.pricing.cacheReadPerMillion ??
    model.pricing.cachedInputPerMillion

  if (
    effectiveCacheHitShare > 0 &&
    (
      cacheReadPrice === undefined ||
      !Number.isFinite(cacheReadPrice) ||
      cacheReadPrice < 0 ||
      cacheReadPrice > model.pricing.inputPerMillion
    )
  ) {
    throw new Error(
      `Verified cache-read pricing is missing or invalid for ${model.name}.`,
    )
  }

  const monthlyInputTokens =
    workload.monthlyRequests *
    workload.avgInputTokens

  const cacheHitTokens =
    monthlyInputTokens * effectiveCacheHitShare

  const cacheWriteTokens =
    monthlyInputTokens * effectiveCacheWriteShare

  const cacheReadSavings =
    effectiveCacheHitShare > 0
      ? (cacheHitTokens / 1_000_000) *
        (
          model.pricing.inputPerMillion -
          (cacheReadPrice as number)
        )
      : 0

  let cacheWriteCost = 0

  if (effectiveCacheWriteShare > 0) {
    if (!workload.cacheWriteDuration) {
      throw new Error(
        `Cache write duration is required for workload ${workload.id}.`,
      )
    }

    const writePrice = getCacheWritePrice(
      model,
      workload.cacheWriteDuration,
    )

    const standardWriteCost =
      (cacheWriteTokens / 1_000_000) *
      model.pricing.inputPerMillion

    const actualWriteCost =
      (cacheWriteTokens / 1_000_000) *
      writePrice

    // Incremental cost compared with normal input processing.
    cacheWriteCost =
      actualWriteCost - standardWriteCost
  }

  return {
    cacheReadSavings,
    cacheWriteCost,
  }
}

export function optimizeWorkloadCost(
  workloads: WorkloadLine[],
  models: Model[],
  options: OptimizationOptions,
): OptimizationResult {
  if (workloads.length === 0) {
    throw new Error(
      'At least one workload is required for optimization.',
    )
  }

  const breakdown = workloads.map((workload) => {
    const model = models.find(
      (item) => item.id === workload.modelId,
    )

    if (!model) {
      throw new Error(
        `Model ${workload.modelId} was not found in the catalogue.`,
      )
    }

    validateOptimizationShares(workload)

    const baseline = calculateWorkloadCost(
      workload,
      model,
    )

    const batchSavings = calculateBatchSavings(
      workload,
      model,
    )

    const costAfterBatch =
      baseline.totalCost - batchSavings

    const {
      cacheReadSavings,
      cacheWriteCost,
    } = calculateCacheCosts(
      workload,
      model,
      model.pricing.batchDiscountStacksWithCaching === true,
    )

    const cacheSavings =
      cacheReadSavings - cacheWriteCost

    const costAfterCaching =
      costAfterBatch - cacheSavings

    if (costAfterCaching < -1e-8) {
      throw new Error(
        `Optimization produced a negative cost for workload ${workload.id}. Check pricing and traffic assumptions.`,
      )
    }

    const committedCapacitySavings =
      options.useCommittedCapacity
        ? Math.max(0, costAfterCaching) * 0.2
        : 0

    const optimizedCost =
      Math.max(0, costAfterCaching) -
      committedCapacitySavings

    return {
      workloadId: workload.id,
      modelId: model.id,
      modelName: model.name,
      baselineCost: baseline.totalCost,
      batchSavings,
      costAfterBatch,
      cacheReadSavings,
      cacheWriteCost,
      cacheSavings,
      costAfterCaching,
      committedCapacitySavings,
      optimizedCost,
    }
  })

  const sum = (
    key: keyof Omit<
      OptimizedWorkloadBreakdown,
      'workloadId' | 'modelId' | 'modelName'
    >,
  ) =>
    breakdown.reduce(
      (total, item) => total + item[key],
      0,
    )

  const baselineMonthlyCost =
    sum('baselineCost')

  const totalBatchSavings =
    sum('batchSavings')

  const costAfterBatch =
    sum('costAfterBatch')

  const totalCacheReadSavings =
    sum('cacheReadSavings')

  const totalCacheWriteCost =
    sum('cacheWriteCost')

  const totalCacheSavings =
    sum('cacheSavings')

  const costAfterCaching =
    sum('costAfterCaching')

  const totalCommittedCapacitySavings =
    sum('committedCapacitySavings')

  const optimizedMonthlyCost =
    sum('optimizedCost')

  const totalMonthlySavings =
    baselineMonthlyCost - optimizedMonthlyCost

  const monthlySavingsPercentage =
    baselineMonthlyCost > 0
      ? (totalMonthlySavings / baselineMonthlyCost) * 100
      : 0

  return {
    currency: 'USD',

    baselineMonthlyCost,

    totalBatchSavings,
    costAfterBatch,

    totalCacheReadSavings,
    totalCacheWriteCost,
    totalCacheSavings,
    costAfterCaching,

    totalCommittedCapacitySavings,
    optimizedMonthlyCost,

    totalMonthlySavings,
    monthlySavingsPercentage,
    annualSavings: totalMonthlySavings * 12,

    committedCapacityApplied:
      options.useCommittedCapacity,

    breakdown,
  }
}
