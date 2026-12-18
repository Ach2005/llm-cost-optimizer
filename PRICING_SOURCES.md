
# Pricing Sources

Last reviewed: 18 December 2026

Currency: USD

Pricing unit: USD per 1 million tokens unless otherwise stated.

## Pricing Integrity

Only official provider documentation is accepted as a primary pricing source.

A model must not be used in production cost calculations until:

- Its exact API model ID is confirmed.
- Standard input and output prices are confirmed.
- Applicable context and service-tier conditions are recorded.
- Cache and batch pricing are independently verified.
- The verification date is recorded.

Unverified prices must remain unavailable to the production calculator.

## 1. OpenAI

Official pricing:

https://developers.openai.com/api/docs/pricing

Pricing characteristics:

- Model-specific input and output prices.
- Context-length and service-tier conditions.
- Separate cached-input prices.
- Separate cache-write prices for different retention durations.
- Batch pricing for eligible requests.

Cache-write duration support in the application:

- 30 minutes
- 12 hours

The calculator must not use a generic cache-write price across different retention durations.

Verification status:

Existing catalogue entry is provisional and must not be used in production calculations until the exact current model ID and pricing conditions are confirmed.

## 2. Anthropic

Official pricing:

https://www.anthropic.com/pricing

Official model documentation:

https://docs.anthropic.com/en/docs/about-claude/models/overview

Pricing characteristics:

- Model-specific input and output rates.
- Separate cache-read and cache-write rates.
- Different cache-write retention durations.
- Batch pricing conditions.
- Prompt-length conditions may change prices.

Cache-write duration support in the application:

- 5 minutes
- 1 hour

Verification status:

Existing catalogue entry is provisional. Confirm current model IDs, rates and retention conditions before enabling production calculations.

## 3. Google Gemini

Official pricing:

https://ai.google.dev/gemini-api/docs/pricing

Official model documentation:

https://ai.google.dev/gemini-api/docs/models

Pricing characteristics to verify:

- Standard input and output prices.
- Cached input prices.
- Cache storage charges.
- Batch pricing.
- Context-length thresholds.
- Preview-model availability and pricing.

Important:

Use Gemini Developer API prices, not Vertex AI prices.

Verification status:

Existing catalogue entry is provisional. Do not enable production calculations until exact model-level pricing and conditions have been verified.

## 4. Mistral

Official pricing:

https://docs.mistral.ai/inference/pricing

Pricing characteristics:

- Model-specific input and output rates.
- Cached input rates for supported models.
- Regional inference conditions.
- Batch and priority conditions must be checked independently.

Important:

Cached input is not available for every model.

Verification status:

Existing catalogue entry is provisional. Verify exact model IDs and current rates before enabling production calculations.

## 5. DeepSeek

Official pricing:

https://api-docs.deepseek.com/quick_start/pricing

Pricing characteristics:

- Cache-hit input rates.
- Cache-miss input rates.
- Output rates.
- Peak and off-peak pricing.

Important:

Peak and off-peak prices differ.

The current calculator does not yet implement time-based pricing. Therefore, DeepSeek's time-dependent pricing must not be represented as one universal flat price.

Verification status:

Existing catalogue entry is provisional and unavailable to production calculations.

## 6. Groq

Official pricing:

https://groq.com/pricing/

Official model documentation:

https://console.groq.com/docs/models

Prompt caching:

https://console.groq.com/docs/prompt-caching

Batch:

https://console.groq.com/docs/batch

Pricing characteristics:

- Hosted open-weight models.
- Model-specific input and output rates.
- Caching conditions.
- Batch processing conditions.
- Some model listings may require contacting sales.

Important:

Groq is the hosting provider. The underlying model owner may be a different company.

Do not assign a price to a contact-sales model.

Verification status:

Existing Llama catalogue entry is provisional. Verify exact current model ID and pricing before enabling production calculations.

## 7. Together AI

Official pricing:

https://www.together.ai/pricing

Official model documentation:

https://docs.together.ai/docs/serverless-models

Pricing characteristics to verify:

- Exact hosted model ID.
- Input and output rates.
- Context limits.
- Availability and hosting conditions.
- Batch and caching support where applicable.

Verification status:

No model should be marked verified until its exact API model ID and price have been confirmed from official documentation.

## Cache Pricing Rules

1. Cache reads and cache writes are different billing operations.
2. Cache-write retention duration must match the provider's actual pricing.
3. Never assume cache support across all providers.
4. Cache storage charges must be represented separately where applicable.
5. Never assume cache and batch discounts stack.
6. Do not apply a cache-read discount to cache-write traffic.
7. Do not subtract overlapping batch/cache traffic twice.
8. If pricing conditions cannot be represented accurately, disable that optimization for the model.

## Batch Pricing Rules

1. Batch eligibility must be provider-specific.
2. Use official batch input and output rates.
3. Do not assume every model supports batch processing.
4. Do not combine batch and cache discounts unless explicitly supported.
5. Record eligibility assumptions separately from measured usage.

## Verification Rules

1. Use official provider documentation as the primary source.
2. Never invent or estimate an API price.
3. Store prices in USD per million tokens.
4. Record the date each price was actually verified.
5. Record pricing conditions and effective dates.
6. Do not assume caching or batch support across providers.
7. Mark unverified model prices as unavailable.
8. Review pricing whenever providers publish changes.
9. Keep provider-specific pricing rules separate from core cost calculation.
10. Never mark a price verified simply because a model appears in a provider's model list.
