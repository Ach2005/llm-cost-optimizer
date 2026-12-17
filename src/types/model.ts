
import type { Provider } from './workload'

export type ModelCatalogueTier =
  | 'flagship'
  | 'mid-tier'
  | 'smallest'

export interface ModelPricing {
  inputPerMillion: number
  outputPerMillion: number

  cachedInputPerMillion?: number

  cacheWrite5mPerMillion?: number
  cacheWrite1hPerMillion?: number

  batchInputPerMillion?: number
  batchOutputPerMillion?: number
}

export interface Model {
  id: string
  name: string
  provider: Provider
  apiModelId: string

  catalogueTier: ModelCatalogueTier

  pricing: ModelPricing

  contextWindowTokens: number

  pricingSourceUrl: string
  pricingCheckedAt: string

  pricingNotes?: string
}
