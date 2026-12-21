
import type { Model } from '../types/model'
import type { WorkloadLine } from '../types/workload'

export interface WorkloadCostBreakdown {
  workloadId: string
  modelId: string
  modelName: string
  monthlyInputTokens: number
  monthlyOutputTokens: number
  inputCost: number
  outputCost: number
  totalCost: number
}

export interface CostCalculationResult {
  currency: 'USD'
  totalMonthlyCost: number
  totalInputTokens: number
  totalOutputTokens: number
  breakdown: WorkloadCostBreakdown[]
}

function validateWorkload(workload: WorkloadLine): void {
  const values = [
    workload.monthlyRequests,
    workload.avgInputTokens,
    workload.avgOutputTokens,
  ]

  const hasInvalidValue = values.some(
    (value) => !Number.isFinite(value) || value < 0,
  )

  if (hasInvalidValue) {
    throw new Error(
      `Invalid token volume or request count in workload ${workload.id}.`,
    )
  }
}

function validateModel(model: Model): void {
  if (!model.pricingVerified) {
    throw new Error(
      `Pricing for ${model.name} has not been verified.`,
    )
  }

  const inputPrice = model.pricing.inputPerMillion
  const outputPrice = model.pricing.outputPerMillion

  if (
    !Number.isFinite(inputPrice) ||
    !Number.isFinite(outputPrice) ||
    inputPrice < 0 ||
    outputPrice < 0
  ) {
    throw new Error(
      `Invalid input or output pricing for ${model.name}.`,
    )
  }
}

export function calculateWorkloadCost(
  workload: WorkloadLine,
  model: Model,
): WorkloadCostBreakdown {
  validateWorkload(workload)
  validateModel(model)

  if (workload.modelId !== model.id) {
    throw new Error(
      `Selected model does not match workload ${workload.id}.`,
    )
  }

  const monthlyInputTokens =
    workload.monthlyRequests * workload.avgInputTokens

  const monthlyOutputTokens =
    workload.monthlyRequests * workload.avgOutputTokens

  const inputCost =
    (monthlyInputTokens / 1_000_000) *
    model.pricing.inputPerMillion

  const outputCost =
    (monthlyOutputTokens / 1_000_000) *
    model.pricing.outputPerMillion

  const totalCost = inputCost + outputCost

  return {
    workloadId: workload.id,
    modelId: model.id,
    modelName: model.name,
    monthlyInputTokens,
    monthlyOutputTokens,
    inputCost,
    outputCost,
    totalCost,
  }
}

export function calculateTotalWorkloadCost(
  workloads: WorkloadLine[],
  models: Model[],
): CostCalculationResult {
  const breakdown = workloads.map((workload) => {
    const model = models.find(
      (item) => item.id === workload.modelId,
    )

    if (!model) {
      throw new Error(
        `Model ${workload.modelId} was not found in the catalogue.`,
      )
    }

    return calculateWorkloadCost(workload, model)
  })

  const totalMonthlyCost = breakdown.reduce(
    (total, item) => total + item.totalCost,
    0,
  )

  const totalInputTokens = breakdown.reduce(
    (total, item) => total + item.monthlyInputTokens,
    0,
  )

  const totalOutputTokens = breakdown.reduce(
    (total, item) => total + item.monthlyOutputTokens,
    0,
  )

  return {
    currency: 'USD',
    totalMonthlyCost,
    totalInputTokens,
    totalOutputTokens,
    breakdown,
  }
}
