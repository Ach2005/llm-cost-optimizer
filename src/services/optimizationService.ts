
import type { Model } from '../types/model'
import type { WorkloadLine } from '../types/workload'
import {
  calculateWorkloadCost,
} from './costCalculationService'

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

  committedCapacitySavings: number
  optimizedCost: number
}

export interface OptimizationResult {
  currency: 'USD'

  baselineMonthlyCost: number
  totalBatchSavings: number
  costAfterBatch: number

  totalCommittedCapacitySavings: number
  optimizedMonthlyCost: number

  totalMonthlySavings: number
  monthlySavingsPercentage: number
  annualSavings: number

  committedCapacityApplied: boolean

  breakdown: OptimizedWorkloadBreakdown[]
}

function validateBatchShare(workload: WorkloadLine): void {
  const share = workload.batchEligibleShare

  if (
    !Number.isFinite(share) ||
    share < 0 ||
    share > 1
  ) {
    throw new Error(
      `Invalid batch eligibility share in workload ${workload.id}. Expected a value between 0 and 1.`,
    )
  }
}

function calculateBatchCost(
  workload: WorkloadLine,
  model: Model,
): number {
  validateBatchShare(workload)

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

  const batchInputCost =
    (batchInputTokens / 1_000_000) *
    batchInputPrice

  const batchOutputCost =
    (batchOutputTokens / 1_000_000) *
    batchOutputPrice

  return batchInputCost + batchOutputCost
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

    const baseline = calculateWorkloadCost(
      workload,
      model,
    )

    const batchCost = calculateBatchCost(
      workload,
      model,
    )

    const batchSavings =
      baseline.totalCost -
      (
        baseline.totalCost *
        (1 - workload.batchEligibleShare)
        +
        batchCost
      )

    const costAfterBatch =
      baseline.totalCost - batchSavings

    const committedCapacitySavings =
      options.useCommittedCapacity
        ? costAfterBatch * 0.20
        : 0

    const optimizedCost =
      costAfterBatch - committedCapacitySavings

    return {
      workloadId: workload.id,
      modelId: model.id,
      modelName: model.name,
      baselineCost: baseline.totalCost,
      batchSavings,
      costAfterBatch,
      committedCapacitySavings,
      optimizedCost,
    }
  })

  const sum = (
    key:
      | 'baselineCost'
      | 'batchSavings'
      | 'costAfterBatch'
      | 'committedCapacitySavings'
      | 'optimizedCost',
  ) =>
    breakdown.reduce(
      (total, item) => total + item[key],
      0,
    )

  const baselineMonthlyCost = sum('baselineCost')
  const totalBatchSavings = sum('batchSavings')
  const costAfterBatch = sum('costAfterBatch')

  const totalCommittedCapacitySavings =
    sum('committedCapacitySavings')

  const optimizedMonthlyCost = sum('optimizedCost')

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
