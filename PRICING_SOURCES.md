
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
https://platform.openai.com/pricing/

Models identified:
- GPT-6.3 Astra
- GPT-6.2 Sol
- GPT-6.1 Terra
- GPT-6 Luna

Verified documentation:
- Model pricing is published by processing mode.
- Short-context and long-context rates differ.
- Prompt caching has separate cached-input and cache-write rates.
- Eligible background requests have separate pricing.

Source:
https://platform.openai.com/pricing/

Verification status:
Model family and pricing structure located.
Do not use a single universal rate across modes or context lengths.

## 2. Anthropic

Official pricing:
https://www.anthropic.com/pricing

Official model information:
https://docs.anthropic.com/en/docs/about-claude/models/overview

Models identified:
- Claude Haiku 5.5
- Claude Sonnet 5.5
- Claude Opus 5.5

Verified documentation:
- Model-specific input and output prices are published.
- Cache reads and writes have separate rates.
- Prompt-length conditions can affect pricing.
- Batch processing has separate pricing conditions.

Sources:
https://www.anthropic.com/claude/haiku
https://www.anthropic.com/claude-sonnet-5-5
https://www.anthropic.com/claude-opus-5-5

Verification status:
Model families and standard pricing information located.
Verify complete cache-write retention and batch conditions before enabling those savings calculations.

## 3. Google Gemini

Official pricing:
https://ai.google.dev/gemini-api/docs/pricing

Official model information:
https://ai.google.dev/gemini-api/docs/models

Models under consideration:
- Gemini 3.1 Pro Preview
- Gemini 3.8 Flash
- Gemini 3.1 Flash-Lite

Verification status:
Pending complete model-level verification.

Required checks:
- Exact API model IDs.
- Standard input and output prices.
- Cached input prices.
- Cache storage charges.
- Batch pricing.
- Context-length thresholds.
- Preview-model availability and pricing conditions.

Important:
Use Gemini Developer API prices, not Vertex AI prices.

Do not enable unverified models in production calculations.

## 4. Mistral

Official pricing:
https://docs.mistral.ai/inference/pricing

Models identified:
- Mistral Large 4
- Mistral Small 4
- Ministral 3 14B
- Ministral 3 8B
- Ministral 3 3B

Verified documentation:
The official pricing page lists standard input, cached input where supported, and output prices.

Important:
Cached input is not available for every model.
Regional inference may have a separate surcharge.
Batch and priority conditions must be checked separately.

Verification status:
Standard model pricing information located.
Provider-specific conditions must be represented in the catalogue.

## 5. DeepSeek

Official pricing:
https://api-docs.deepseek.com/quick_start/pricing

Models identified:
- DeepSeek Flash
- DeepSeek V4 Pro

Verified documentation:
- Cache-hit input pricing.
- Cache-miss input pricing.
- Output pricing.
- Peak and off-peak pricing.
- Current API model naming.

Important:
Peak and off-peak prices differ.
The calculator must not apply one rate to all hours.

Verification status:
Official model families and pricing structure located.
Implement time-based pricing before claiming accurate DeepSeek savings.

## 6. Groq

Official pricing:
https://groq.com/pricing/

Official supported models:
https://console.groq.com/docs/models

Prompt caching:
https://console.groq.com/docs/prompt-caching

Batch:
https://console.groq.com/docs/batch

Models identified:
- OpenAI GPT-OSS 20B
- OpenAI GPT-OSS 120B

Verified documentation:
- Both model IDs are documented.
- Input and output prices are published.
- Prompt caching is supported for these models.
- Cached input receives a 50% discount.
- Batch pricing provides a 50% discount.
- Cache and batch discounts do not stack.

Important:
Groq is the hosting provider for these open-weight models.
Do not confuse model ownership with API hosting.

Verification status:
Model IDs and standard pricing located.
Confirm the current batch eligibility and API conditions before implementation.

## Pricing Integrity Rules

1. Use official provider documentation as the primary source.
2. Never invent or estimate an API price.
3. Store prices in USD per million tokens.
4. Record the date each price was actually verified.
5. Record pricing conditions and effective dates.
6. Do not assume caching or batch support across providers.
7. Do not combine discounts unless the provider explicitly permits it.
8. Mark unverified model prices as unavailable.
9. Review pricing whenever providers publish changes.
10. Keep provider-specific pricing rules separate from the core cost calculation.
