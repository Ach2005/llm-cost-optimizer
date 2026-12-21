
import { MODEL_CATALOGUE } from '../data/models'
import type { WorkloadLine } from '../types/workload'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:5000'

interface BackendWorkload {
  provider: WorkloadLine['provider']
  model_id: string
  model_name: string
  monthly_requests: number
  avg_input_tokens: number
  avg_output_tokens: number
  task_type: WorkloadLine['taskType']
  quality_requirement: WorkloadLine['qualityRequirement']
  repeated_prefix_share: number
  cache_hit_share: number
  cache_write_share: number
  batch_eligible_share: number
  inferred_fields: string[]
}

interface BackendIntakeResponse {
  workloads: BackendWorkload[]
  clarification_needed: boolean
  clarification_question: string | null
}

interface BackendError {
  error?: string
  fallback?: string
}

export interface IntakeResult {
  workloads: WorkloadLine[]
  clarificationNeeded: boolean
  clarificationQuestion: string | null
}

export class IntakeError extends Error {
  fallback: boolean

  constructor(message: string, fallback = true) {
    super(message)
    this.name = 'IntakeError'
    this.fallback = fallback
  }
}

const inferredFieldMap: Record<string, string> = {
  model_id: 'modelId',
  model_name: 'modelName',
  monthly_requests: 'monthlyRequests',
  avg_input_tokens: 'avgInputTokens',
  avg_output_tokens: 'avgOutputTokens',
  task_type: 'taskType',
  quality_requirement: 'qualityRequirement',
  repeated_prefix_share: 'repeatedPrefixShare',
  cache_hit_share: 'cacheHitShare',
  cache_write_share: 'cacheWriteShare',
  batch_eligible_share: 'batchEligibleShare',
}

function convertInferredFields(fields: string[]): string[] {
  return fields.map((field) => inferredFieldMap[field] ?? field)
}

function validateBackendWorkload(
  item: BackendWorkload,
): WorkloadLine {
  const model = MODEL_CATALOGUE.find(
    (candidate) => candidate.id === item.model_id,
  )

  if (!model) {
    throw new IntakeError(
      `The AI selected an unavailable model: ${item.model_id}`,
    )
  }

  if (
    item.provider !== model.provider ||
    item.model_name !== model.name
  ) {
    throw new IntakeError(
      'The AI returned inconsistent provider or model information.',
    )
  }

  const numericValues = [
    item.monthly_requests,
    item.avg_input_tokens,
    item.avg_output_tokens,
    item.repeated_prefix_share,
    item.cache_hit_share,
    item.cache_write_share,
    item.batch_eligible_share,
  ]

  if (
    numericValues.some(
      (value) => !Number.isFinite(value) || value < 0,
    )
  ) {
    throw new IntakeError(
      'The AI returned invalid numeric workload values.',
    )
  }

  const shares = [
    item.repeated_prefix_share,
    item.cache_hit_share,
    item.cache_write_share,
    item.batch_eligible_share,
  ]

  if (shares.some((value) => value > 1)) {
    throw new IntakeError(
      'The AI returned a percentage outside the allowed range.',
    )
  }

  if (
    item.cache_hit_share + item.cache_write_share >
    item.repeated_prefix_share + 1e-9
  ) {
    throw new IntakeError(
      'The AI returned inconsistent cache percentages.',
    )
  }

  return {
    id: crypto.randomUUID(),
    provider: model.provider,
    modelId: model.id,
    modelName: model.name,
    monthlyRequests: item.monthly_requests,
    avgInputTokens: item.avg_input_tokens,
    avgOutputTokens: item.avg_output_tokens,
    taskType: item.task_type,
    qualityRequirement: item.quality_requirement,
    repeatedPrefixShare: item.repeated_prefix_share,
    cacheHitShare: item.cache_hit_share,
    cacheWriteShare: item.cache_write_share,
    batchEligibleShare: item.batch_eligible_share,
    inferredFields: convertInferredFields(
      item.inferred_fields ?? [],
    ),
  }
}

export async function generateWorkloadFromDescription(
  description: string,
): Promise<IntakeResult> {
  const trimmedDescription = description.trim()

  if (!trimmedDescription) {
    throw new IntakeError('Please describe your LLM workload.')
  }

  if (trimmedDescription.length > 4000) {
    throw new IntakeError(
      'Your description must be 4,000 characters or fewer.',
    )
  }

  const controller = new AbortController()
  const timeoutId = window.setTimeout(
    () => controller.abort(),
    25000,
  )

  try {
    const response = await fetch(`${API_BASE_URL}/api/intake`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
      body: JSON.stringify({
        description: trimmedDescription,
        allowed_models: MODEL_CATALOGUE.map((model) => ({
          id: model.id,
          name: model.name,
          provider: model.provider,
        })),
      }),
    })

    const responseData: unknown = await response.json()

    if (!response.ok) {
      const errorData = responseData as BackendError

      throw new IntakeError(
        errorData.error ?? 'AI intake could not process your request.',
        errorData.fallback === 'manual',
      )
    }

    const result = responseData as BackendIntakeResponse

    if (
      !Array.isArray(result.workloads) ||
      result.workloads.length === 0
    ) {
      throw new IntakeError(
        'The AI did not return any valid workloads.',
      )
    }

    if (result.workloads.length > 10) {
      throw new IntakeError(
        'The AI returned too many workload entries.',
      )
    }

    return {
      workloads: result.workloads.map(validateBackendWorkload),
      clarificationNeeded: result.clarification_needed,
      clarificationQuestion: result.clarification_question,
    }
  } catch (error) {
    if (error instanceof IntakeError) {
      throw error
    }

    if (error instanceof Error && error.name === 'AbortError') {
      throw new IntakeError(
        'The AI request timed out. Please use the manual form.',
      )
    }

    throw new IntakeError(
      'Could not connect to the AI service. Check that the backend is running.',
    )
  } finally {
    window.clearTimeout(timeoutId)
  }
}
