
import type { Provider } from './workload'

export type ModelCatalogueTier =
  | 'flagship'
  | 'mid-tier'
  | 'smallest'

export type CacheWriteDuration = '5m' | '1h' | '30m' | '12h'

export type PricingConditionType =
  | 'context-window'
  | 'service-tier'
  | 'peak-hours'
  | 'off-peak-hours'
  | 'region'
  | 'other'

export interface PricingCondition {
  type: PricingConditionType
  description: string
  threshold?: number
  value?: string
  inputPerMillion?: number
  outputPerMillion?: number
}

export interface ModelPricing {
  inputPerMillion: number
  outputPerMillion: number

  cachedInputPerMillion?: number
  cacheReadPerMillion?: number

  cacheWrite5mPerMillion?: number
  cacheWrite1hPerMillion?: number
  cacheWrite30mPerMillion?: number
  cacheWrite12hPerMillion?: number

  cacheStoragePerMillionTokensPerHour?: number

  batchInputPerMillion?: number
  batchOutputPerMillion?: number

  cachingSupported?: boolean
  batchSupported?: boolean
  batchDiscountStacksWithCaching?: boolean

  conditions?: PricingCondition[]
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
  pricingEffectiveFrom?: string

  pricingVerified: boolean

  pricingNotes?: string
}
