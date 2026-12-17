
import { MODEL_CATALOGUE } from '../data/models'
import type { Model } from '../types/model'
import type { Provider } from '../types/workload'

/**
 * Returns every model in the catalogue.
 * Includes provisional entries for display and review.
 */
export function getAllModels(): Model[] {
  return MODEL_CATALOGUE
}

/**
 * Returns only models whose pricing has been verified.
 * Use this function for all cost calculations.
 */
export function getVerifiedModels(): Model[] {
  return MODEL_CATALOGUE.filter(
    (model) => model.pricingVerified,
  )
}

/**
 * Returns models that still need pricing verification.
 */
export function getUnverifiedModels(): Model[] {
  return MODEL_CATALOGUE.filter(
    (model) => !model.pricingVerified,
  )
}

/**
 * Finds a model using its internal catalogue ID.
 */
export function getModelById(id: string): Model | undefined {
  return MODEL_CATALOGUE.find(
    (model) => model.id === id,
  )
}

/**
 * Returns models belonging to a provider.
 */
export function getModelsByProvider(
  provider: Provider,
): Model[] {
  return MODEL_CATALOGUE.filter(
    (model) => model.provider === provider,
  )
}

/**
 * Returns models belonging to a catalogue tier.
 */
export function getModelsByTier(
  tier: Model['catalogueTier'],
): Model[] {
  return MODEL_CATALOGUE.filter(
    (model) => model.catalogueTier === tier,
  )
}

/**
 * Returns only verified models belonging to a provider.
 */
export function getVerifiedModelsByProvider(
  provider: Provider,
): Model[] {
  return MODEL_CATALOGUE.filter(
    (model) =>
      model.provider === provider &&
      model.pricingVerified,
  )
}

/**
 * Returns all providers represented in the catalogue.
 */
export function getProviders(): Provider[] {
  return [
    ...new Set(
      MODEL_CATALOGUE.map((model) => model.provider),
    ),
  ]
}

/**
 * Checks whether a model can safely be used
 * for cost calculations.
 */
export function isModelPricingVerified(
  modelId: string,
): boolean {
  const model = getModelById(modelId)

  return model?.pricingVerified === true
}
