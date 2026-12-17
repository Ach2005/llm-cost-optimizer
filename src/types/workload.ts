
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
  batchEligibleShare: number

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
