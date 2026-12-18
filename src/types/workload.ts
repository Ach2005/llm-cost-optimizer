
export type Provider =
  | 'openai'
  | 'anthropic'
  | 'google'
  | 'mistral'
  | 'deepseek'
  | 'groq'
  | 'together'

export type TaskType =
  | 'chat'
  | 'classification'
  | 'summarization'
  | 'code-generation'
  | 'rag'
  | 'agentic'

export type QualityRequirement =
  | 'frontier'
  | 'good-enough'
  | 'cheapest'

export type CacheWriteDuration = '5m' | '1h' | '30m' | '12h'

export interface WorkloadLine {
  id: string

  provider: Provider
  modelId: string
  modelName: string

  monthlyRequests: number

  avgInputTokens: number
  avgOutputTokens: number

  taskType: TaskType
  qualityRequirement: QualityRequirement

  repeatedPrefixShare: number
  cacheHitShare: number
  cacheWriteShare: number
  cacheWriteDuration?: CacheWriteDuration

  batchEligibleShare: number

  // Fractions of total monthly input-token volume that
  // are both batch-eligible and cache-eligible.
  // These are explicit assumptions, not measured telemetry.
  batchCacheHitOverlapShare?: number
  batchCacheWriteOverlapShare?: number

  inferredFields?: string[]
}

export interface WorkloadReport {
  id: string
  name: string
  workloads: WorkloadLine[]
  createdAt: string
}

export interface WorkloadFormState {
  workloads: WorkloadLine[]
  isDirty: boolean
}
