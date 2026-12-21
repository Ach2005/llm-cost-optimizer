
import type { Model } from '../types/model'

const checkedAt = '2026-12-19'

export const MODEL_CATALOGUE: Model[] = [
  // OPENAI
  {
    id: 'gpt-6.3-astra',
    name: 'GPT-6.3 Astra',
    provider: 'openai',
    apiModelId: 'gpt-6.3-astra',
    catalogueTier: 'flagship',
    pricing: {
      inputPerMillion: 8,
      outputPerMillion: 40,
      cachedInputPerMillion: 0.4,
      cacheWrite30mPerMillion: 10,
      cacheWrite12hPerMillion: 20,
      cachingSupported: true,
      conditions: [
        {
          type: 'context-window',
          description: 'Long-context pricing applies above 272K input tokens.',
          threshold: 272000,
          inputPerMillion: 16,
          outputPerMillion: 60,
        },
      ],
    },
    contextWindowTokens: 1050000,
    pricingSourceUrl: 'https://developers.openai.com/api/docs/pricing',
    pricingCheckedAt: checkedAt,
    pricingVerified: false,
    pricingNotes:
      'Standard rates apply up to 272K input tokens. Long-context rates are represented as a pricing condition. The cost engine must apply the condition before this model can be marked verified.',
  },
  {
    id: 'gpt-6.2-sol',
    name: 'GPT-6.2 Sol',
    provider: 'openai',
    apiModelId: 'gpt-6.2-sol',
    catalogueTier: 'mid-tier',
    pricing: {
      inputPerMillion: 2,
      outputPerMillion: 10,
      cachedInputPerMillion: 0.1,
      cacheWrite30mPerMillion: 2.5,
      cacheWrite12hPerMillion: 5,
      cachingSupported: true,
      conditions: [
        {
          type: 'context-window',
          description: 'Long-context pricing applies above 272K input tokens. Higher rates require verification.',
          threshold: 272000,
        },
      ],
    },
    contextWindowTokens: 1050000,
    pricingSourceUrl: 'https://developers.openai.com/api/docs/pricing',
    pricingCheckedAt: checkedAt,
    pricingVerified: false,
    pricingNotes:
      'Standard short-context rates. Long-context threshold is recorded, but the higher rates have not been verified for this model.',
  },
  {
    id: 'gpt-6.1-terra',
    name: 'GPT-6.1 Terra',
    provider: 'openai',
    apiModelId: 'gpt-6.1-terra',
    catalogueTier: 'mid-tier',
    pricing: {
      inputPerMillion: 1,
      outputPerMillion: 5,
      cachedInputPerMillion: 0.05,
      cacheWrite30mPerMillion: 1.25,
      cacheWrite12hPerMillion: 2.5,
      cachingSupported: true,
      conditions: [
        {
          type: 'context-window',
          description: 'Long-context pricing applies above 272K input tokens. Higher rates require verification.',
          threshold: 272000,
        },
      ],
    },
    contextWindowTokens: 1050000,
    pricingSourceUrl: 'https://developers.openai.com/api/docs/pricing',
    pricingCheckedAt: checkedAt,
    pricingVerified: false,
    pricingNotes:
      'Standard short-context rates. Long-context threshold is recorded, but the higher rates have not been verified for this model.',
  },
  {
    id: 'gpt-6-luna',
    name: 'GPT-6 Luna',
    provider: 'openai',
    apiModelId: 'gpt-6-luna',
    catalogueTier: 'smallest',
    pricing: {
      inputPerMillion: 0.1,
      outputPerMillion: 0.5,
      cachedInputPerMillion: 0.01,
      cacheWrite30mPerMillion: 0.125,
      cacheWrite12hPerMillion: 0.25,
      cachingSupported: true,
      conditions: [
        {
          type: 'context-window',
          description: 'Long-context pricing applies above 272K input tokens. Higher rates require verification.',
          threshold: 272000,
        },
      ],
    },
    contextWindowTokens: 1050000,
    pricingSourceUrl: 'https://developers.openai.com/api/docs/pricing',
    pricingCheckedAt: checkedAt,
    pricingVerified: false,
    pricingNotes:
      'Standard short-context rates. Long-context threshold is recorded, but the higher rates have not been verified for this model.',
  },

  // ANTHROPIC
  {
    id: 'claude-opus-5-5',
    name: 'Claude Opus 5.5',
    provider: 'anthropic',
    apiModelId: 'claude-opus-5-5',
    catalogueTier: 'flagship',
    pricing: {
      inputPerMillion: 4,
      outputPerMillion: 20,
      cacheReadPerMillion: 0.2,
      cacheWrite5mPerMillion: 5,
      cacheWrite1hPerMillion: 8,
      cachingSupported: true,
      batchInputPerMillion: 2,
      batchOutputPerMillion: 10,
      batchSupported: true,
    },
    contextWindowTokens: 1000000,
    pricingSourceUrl:
      'https://platform.claude.com/docs/en/models/opus-5-5/overview',
    pricingCheckedAt: checkedAt,
    pricingVerified: true,
  },
  {
    id: 'claude-sonnet-5-5',
    name: 'Claude Sonnet 5.5',
    provider: 'anthropic',
    apiModelId: 'claude-sonnet-5-5',
    catalogueTier: 'mid-tier',
    pricing: {
      inputPerMillion: 2,
      outputPerMillion: 10,
      cacheReadPerMillion: 0.1,
      cacheWrite5mPerMillion: 2.5,
      cacheWrite1hPerMillion: 4,
      cachingSupported: true,
      batchInputPerMillion: 1,
      batchOutputPerMillion: 5,
      batchSupported: true,
    },
    contextWindowTokens: 1000000,
    pricingSourceUrl:
      'https://platform.claude.com/docs/en/models/sonnet-5-5/overview',
    pricingCheckedAt: checkedAt,
    pricingVerified: true,
  },
  {
    id: 'claude-haiku-5-5',
    name: 'Claude Haiku 5.5',
    provider: 'anthropic',
    apiModelId: 'claude-haiku-5-5',
    catalogueTier: 'smallest',
    pricing: {
      inputPerMillion: 0.1,
      outputPerMillion: 0.5,
      cacheReadPerMillion: 0.01,
      cacheWrite5mPerMillion: 0.125,
      cacheWrite1hPerMillion: 0.2,
      cachingSupported: true,
      batchInputPerMillion: 0.05,
      batchOutputPerMillion: 0.25,
      batchSupported: true,
      conditions: [
        {
          type: 'context-window',
          description: 'Higher rates apply above 100K input tokens.',
          threshold: 100000,
          inputPerMillion: 0.5,
          outputPerMillion: 2.5,
        },
      ],
    },
    contextWindowTokens: 1000000,
    pricingSourceUrl:
      'https://platform.claude.com/docs/en/models/haiku-5-5/overview',
    pricingCheckedAt: checkedAt,
    pricingVerified: false,
    pricingNotes:
      'Rates shown apply up to 100K input tokens. Above 100K, input and output rates increase. Cache-read and cache-write rates also change and are not yet represented by this condition.',
  },

  // GOOGLE GEMINI - GEMINI DEVELOPER API PRICING
  {
    id: 'gemini-3.1-pro-preview',
    name: 'Gemini 3.1 Pro Preview',
    provider: 'google',
    apiModelId: 'gemini-3.1-pro-preview',
    catalogueTier: 'flagship',
    pricing: {
      inputPerMillion: 2,
      outputPerMillion: 12,
      batchInputPerMillion: 1,
      batchOutputPerMillion: 6,
      batchSupported: true,
      conditions: [
        {
          type: 'context-window',
          description: 'Higher rates apply above 200K prompt tokens.',
          threshold: 200000,
          inputPerMillion: 4,
          outputPerMillion: 18,
        },
      ],
    },
    contextWindowTokens: 1000000,
    pricingSourceUrl: 'https://ai.google.dev/gemini-api/docs/pricing',
    pricingCheckedAt: checkedAt,
    pricingVerified: false,
    pricingNotes:
      'Standard rates apply up to 200K prompt tokens. Higher rates apply above 200K. Context caching storage charges are not represented.',
  },
  {
    id: 'gemini-3.5-flash-lite',
    name: 'Gemini 3.5 Flash-Lite',
    provider: 'google',
    apiModelId: 'gemini-3.5-flash-lite',
    catalogueTier: 'mid-tier',
    pricing: {
      inputPerMillion: 0.25,
      outputPerMillion: 1.5,
      batchInputPerMillion: 0.125,
      batchOutputPerMillion: 0.75,
      batchSupported: true,
    },
    contextWindowTokens: 1000000,
    pricingSourceUrl: 'https://ai.google.dev/gemini-api/docs/pricing',
    pricingCheckedAt: checkedAt,
    pricingVerified: true,
    pricingNotes:
      'Gemini Developer API paid-tier standard text input/output rates. Caching is not enabled because storage costs are not represented by the current engine.',
  },
  {
    id: 'gemini-2.5-flash-lite',
    name: 'Gemini 2.5 Flash-Lite',
    provider: 'google',
    apiModelId: 'gemini-2.5-flash-lite',
    catalogueTier: 'smallest',
    pricing: {
      inputPerMillion: 0.1,
      outputPerMillion: 0.4,
      batchInputPerMillion: 0.05,
      batchOutputPerMillion: 0.2,
      batchSupported: true,
    },
    contextWindowTokens: 1000000,
    pricingSourceUrl: 'https://ai.google.dev/gemini-api/docs/pricing',
    pricingCheckedAt: checkedAt,
    pricingVerified: true,
    pricingNotes:
      'Gemini Developer API paid-tier standard text input/output rates. Caching is not enabled because storage costs are not represented by the current engine.',
  },

  // MISTRAL
  {
    id: 'mistral-large-4',
    name: 'Mistral Large 4',
    provider: 'mistral',
    apiModelId: 'mistral-large-4-0',
    catalogueTier: 'flagship',
    pricing: {
      inputPerMillion: 0.7,
      outputPerMillion: 2.1,
    },
    contextWindowTokens: 1000000,
    pricingSourceUrl: 'https://docs.mistral.ai/inference/pricing',
    pricingCheckedAt: checkedAt,
    pricingVerified: true,
    pricingNotes:
      'Standard global inference rates. Regional inference may add a 10% premium. Cached input is available at a separate rate but cache-write and storage costs are not modelled here.',
  },
  {
    id: 'mistral-small-4',
    name: 'Mistral Small 4',
    provider: 'mistral',
    apiModelId: 'mistral-small-2603',
    catalogueTier: 'mid-tier',
    pricing: {
      inputPerMillion: 0.15,
      outputPerMillion: 0.6,
    },
    contextWindowTokens: 256000,
    pricingSourceUrl: 'https://docs.mistral.ai/inference/pricing',
    pricingCheckedAt: checkedAt,
    pricingVerified: true,
    pricingNotes:
      'Standard global inference rates. Regional inference may add a 10% premium.',
  },
  {
    id: 'ministral-3-3b',
    name: 'Ministral 3 3B',
    provider: 'mistral',
    apiModelId: 'ministral-3b-2512',
    catalogueTier: 'smallest',
    pricing: {
      inputPerMillion: 0.1,
      outputPerMillion: 0.1,
    },
    contextWindowTokens: 256000,
    pricingSourceUrl: 'https://docs.mistral.ai/inference/pricing',
    pricingCheckedAt: checkedAt,
    pricingVerified: true,
    pricingNotes:
      'Standard global inference rates. Regional inference may add a 10% premium.',
  },

  // DEEPSEEK
  {
    id: 'deepseek-v4-pro',
    name: 'DeepSeek V4 Pro',
    provider: 'deepseek',
    apiModelId: 'deepseek-v4-pro',
    catalogueTier: 'flagship',
    pricing: {
      inputPerMillion: 1.32,
      outputPerMillion: 3.96,
      cacheReadPerMillion: 0.044,
    },
    contextWindowTokens: 1000000,
    pricingSourceUrl: 'https://api-docs.deepseek.com/quick_start/pricing/',
    pricingCheckedAt: checkedAt,
    pricingVerified: false,
    pricingNotes:
      'Peak rates. Off-peak rates are 50% lower. The current cost engine does not model time-dependent pricing.',
  },
  {
    id: 'deepseek-flash',
    name: 'DeepSeek V4.1 Flash',
    provider: 'deepseek',
    apiModelId: 'deepseek-flash',
    catalogueTier: 'smallest',
    pricing: {
      inputPerMillion: 0.3,
      outputPerMillion: 1.2,
      cacheReadPerMillion: 0.006,
    },
    contextWindowTokens: 1000000,
    pricingSourceUrl: 'https://api-docs.deepseek.com/quick_start/pricing/',
    pricingCheckedAt: checkedAt,
    pricingVerified: false,
    pricingNotes:
      'Peak rates. Off-peak rates are 50% lower. The current cost engine does not model time-dependent pricing. The official API currently lists two models.',
  },

  // GROQ - HOSTED OPEN-WEIGHT MODELS
  {
    id: 'groq-gpt-oss-120b',
    name: 'GPT-OSS 120B (Groq)',
    provider: 'groq',
    apiModelId: 'openai/gpt-oss-120b',
    catalogueTier: 'flagship',
    pricing: {
      inputPerMillion: 0.33,
      outputPerMillion: 0.71,
      cachedInputPerMillion: 0.17,
    },
    contextWindowTokens: 131072,
    pricingSourceUrl:
      'https://console.groq.com/docs/model/openai/gpt-oss-120b',
    pricingCheckedAt: checkedAt,
    pricingVerified: true,
    pricingNotes:
      'Groq-hosted open-weight model. Cached input is separately priced. Cache-write pricing is not listed, so caching optimization is disabled.',
  },
  {
    id: 'groq-gpt-oss-20b',
    name: 'GPT-OSS 20B (Groq)',
    provider: 'groq',
    apiModelId: 'openai/gpt-oss-20b',
    catalogueTier: 'mid-tier',
    pricing: {
      inputPerMillion: 0.17,
      outputPerMillion: 0.36,
      cachedInputPerMillion: 0.09,
    },
    contextWindowTokens: 131072,
    pricingSourceUrl:
      'https://console.groq.com/docs/model/openai/gpt-oss-20b',
    pricingCheckedAt: checkedAt,
    pricingVerified: true,
    pricingNotes:
      'Groq-hosted open-weight model. Cached input is separately priced. Cache-write pricing is not listed, so caching optimization is disabled.',
  },
  {
    id: 'groq-qwen-3-8-27b',
    name: 'Qwen 3.8 27B (Groq Preview)',
    provider: 'groq',
    apiModelId: 'qwen/qwen3.8-27b',
    catalogueTier: 'smallest',
    pricing: {
      inputPerMillion: 0.8,
      outputPerMillion: 4,
    },
    contextWindowTokens: 131072,
    pricingSourceUrl:
      'https://console.groq.com/docs/model/qwen/qwen3.8-27b',
    pricingCheckedAt: checkedAt,
    pricingVerified: false,
    pricingNotes:
      'Preview model. Preview models are intended for evaluation and are not recommended for production workloads.',
  },
]
