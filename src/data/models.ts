
import type { Model } from '../types/model'

export const MODEL_CATALOGUE: Model[] = [
  {
    id: 'gpt-4.1',
    name: 'GPT-4.1',
    provider: 'openai',
    apiModelId: 'gpt-4.1',
    catalogueTier: 'flagship',
    pricing: {
      inputPerMillion: 2,
      outputPerMillion: 8,
      cachedInputPerMillion: 0.5,
      cachingSupported: false,
    },
    contextWindowTokens: 1048576,
    pricingSourceUrl: 'https://developers.openai.com/api/docs/pricing',
    pricingCheckedAt: '2026-12-18',
    pricingVerified: false,
    pricingNotes:
      'Legacy provisional entry. Pricing and cache-write conditions require re-verification. Excluded from production calculations.',
  },
  {
    id: 'claude-sonnet-4-5',
    name: 'Claude Sonnet 4.5',
    provider: 'anthropic',
    apiModelId: 'claude-sonnet-4-5',
    catalogueTier: 'flagship',
    pricing: {
      inputPerMillion: 3,
      outputPerMillion: 15,
      cachedInputPerMillion: 0.3,
      cachingSupported: false,
    },
    contextWindowTokens: 200000,
    pricingSourceUrl: 'https://www.anthropic.com/pricing',
    pricingCheckedAt: '2026-12-18',
    pricingVerified: false,
    pricingNotes:
      'Legacy provisional entry. Current model and cache pricing require re-verification. Excluded from production calculations.',
  },
  {
    id: 'gemini-2.5-flash',
    name: 'Gemini 2.5 Flash',
    provider: 'google',
    apiModelId: 'gemini-2.5-flash',
    catalogueTier: 'mid-tier',
    pricing: {
      inputPerMillion: 0.3,
      outputPerMillion: 2.5,
    },
    contextWindowTokens: 1048576,
    pricingSourceUrl: 'https://ai.google.dev/gemini-api/docs/pricing',
    pricingCheckedAt: '2026-12-18',
    pricingVerified: false,
    pricingNotes:
      'Legacy provisional entry. Current model and pricing conditions require re-verification. Excluded from production calculations.',
  },
  {
    id: 'deepseek-chat',
    name: 'DeepSeek Chat',
    provider: 'deepseek',
    apiModelId: 'deepseek-chat',
    catalogueTier: 'mid-tier',
    pricing: {
      inputPerMillion: 0.28,
      outputPerMillion: 0.42,
    },
    contextWindowTokens: 65536,
    pricingSourceUrl: 'https://api-docs.deepseek.com/quick_start/pricing',
    pricingCheckedAt: '2026-12-18',
    pricingVerified: false,
    pricingNotes:
      'Legacy provisional entry. Peak/off-peak and cache-hit/cache-miss pricing are not represented by this flat rate. Excluded from production calculations.',
  },
  {
    id: 'mistral-large',
    name: 'Mistral Large',
    provider: 'mistral',
    apiModelId: 'mistral-large-latest',
    catalogueTier: 'flagship',
    pricing: {
      inputPerMillion: 2,
      outputPerMillion: 6,
    },
    contextWindowTokens: 128000,
    pricingSourceUrl: 'https://docs.mistral.ai/inference/pricing',
    pricingCheckedAt: '2026-12-18',
    pricingVerified: false,
    pricingNotes:
      'Legacy provisional entry. Current model version and price require re-verification. Excluded from production calculations.',
  },
  {
    id: 'llama-3.3-70b-groq',
    name: 'Llama 3.3 70B (Groq)',
    provider: 'groq',
    apiModelId: 'llama-3.3-70b-versatile',
    catalogueTier: 'mid-tier',
    pricing: {
      inputPerMillion: 0.59,
      outputPerMillion: 0.79,
    },
    contextWindowTokens: 131072,
    pricingSourceUrl: 'https://groq.com/pricing/',
    pricingCheckedAt: '2026-12-18',
    pricingVerified: false,
    pricingNotes:
      'Legacy provisional entry. Do not treat these prices as current verified rates.',
  },
]
