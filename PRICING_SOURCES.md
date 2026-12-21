
# Pricing Sources and Verification Audit

Last reviewed: 2026-12-19

Currency: USD

Pricing unit: USD per 1 million tokens unless otherwise stated.

## 1. Purpose

This document records the official sources used to populate Meterline's
model catalogue.

A model is not considered production-ready merely because its name and
price appear on a provider website.

Before setting `pricingVerified: true`, Meterline must verify:

- Exact API model identifier.
- Provider and hosting platform.
- Standard input price.
- Standard output price.
- Context window.
- Cached input price, if caching is supported.
- Cache-write price and duration, if applicable.
- Batch price and eligibility, if applicable.
- Pricing conditions such as region, context length, and peak hours.

If the current cost engine cannot represent a pricing condition accurately,
the model must remain unverified for calculations.

## 2. Official pricing sources

| Provider | Official source |
|---|---|
| OpenAI | https://developers.openai.com/api/docs/pricing |
| Anthropic | https://platform.claude.com/docs/en/about-claude/pricing |
| Google Cloud Model Garden | https://cloud.google.com/model-garden/pricing |
| Google Gemini API | https://ai.google.dev/gemini-api/docs/pricing |
| Mistral | https://docs.mistral.ai/inference/pricing |
| DeepSeek | https://api-docs.deepseek.com/quick_start/pricing/ |
| Groq | https://console.groq.com/docs/models |
| Together AI | https://docs.together.ai/docs/changelog |

## 3. OpenAI

Source:
https://developers.openai.com/api/docs/pricing

Official standard rates per million tokens:

| Model ID | Input | Output |
|---|---:|---:|
| gpt-6.3-astra | $8.00 | $40.00 |
| gpt-6.2-sol | $2.00 | $10.00 |
| gpt-6.1-terra | $1.00 | $5.00 |
| gpt-6-luna | $0.10 | $0.50 |

Important pricing conditions:

- Long-context pricing applies above 272,000 input tokens for models
  with published long rates.
- Cached input has a separate rate.
- Cache writes have separate 30-minute and 12-hour rates.
- Batch pricing is different from standard pricing.
- Eligible background requests have additional discounted rates.
- Regional processing and FedRAMP can add premiums.

Meterline implementation rule:

Do not use one flat rate for workloads exceeding the published
context threshold. Keep models unverified until the cost engine
supports the relevant pricing conditions.

## 4. Anthropic

Source:
https://platform.claude.com/docs/en/about-claude/pricing

Official standard rates per million tokens:

| Model ID | Input | Output |
|---|---:|---:|
| claude-opus-5-5 | $4.00 | $20.00 |
| claude-sonnet-5-5 | $2.00 | $10.00 |
| claude-haiku-5-5 | $0.10 | $0.50 |

Important pricing conditions:

- Haiku 5.5 has higher pricing for prompts exceeding 100,000 tokens.
- Prompt caching has separate read and write prices.
- Five-minute and one-hour cache writes have different prices.
- Batch processing provides a 50% discount on input and output tokens.
- Tool use can add tokens to the request.

Meterline implementation rule:

Haiku 5.5 must not be treated as having a single flat input price
for all context lengths.

## 5. Google

Official Google Cloud Model Garden source:
https://cloud.google.com/model-garden/pricing

Official Gemini API source:
https://ai.google.dev/gemini-api/docs/pricing

Important distinction:

Google Cloud Model Garden and Gemini Developer API are separate
billing surfaces. Their prices must not be mixed.

Examples of Google Cloud Model Garden standard rates:

| Model | Input | Output |
|---|---:|---:|
| Gemini 3.1 Pro Preview | $2.00 | $12.00 |
| Gemini 3.5 Flash | $2.70 | $16.20 |
| Gemini 3.5 Flash-Lite | $0.54 | $4.50 |
| Gemini 3.1 Flash-Lite | $0.45 | $2.70 |

These are Google Cloud Model Garden rates, not automatically
the Gemini Developer API rates.

Important pricing conditions:

- Gemini 3.1 Pro has different rates above 200,000 input tokens.
- Batch and Flex rates differ from standard rates.
- Cached input has separate rates.
- Regional processing can affect pricing.
- Some promotional prices have expiration dates.

Meterline implementation rule:

Record the billing platform alongside every Google model.
Do not calculate using Model Garden rates if the user is assumed
to use the Gemini Developer API.

## 6. Mistral

Source:
https://docs.mistral.ai/inference/pricing

Official standard rates per million tokens:

| Model | Input | Cached input | Output |
|---|---:|---:|---:|
| Mistral Large 4 | $0.70 | $0.07 | $2.10 |
| Mistral Small 4 | $0.15 | Not listed | $0.60 |
| Ministral 3 14B | $0.20 | Not listed | $0.20 |
| Ministral 3 8B | $0.15 | Not listed | $0.15 |
| Ministral 3 3B | $0.10 | Not listed | $0.10 |

Important pricing conditions:

- Mistral publishes standard, batch, and priority pricing.
- Regional inference can add a 10% premium.
- Cached input pricing is model-dependent.

Meterline implementation rule:

Do not assume caching is supported for a model simply because
another model from the same provider supports it.

## 7. DeepSeek

Source:
https://api-docs.deepseek.com/quick_start/pricing/

Official API model identifiers:

- deepseek-flash
- deepseek-v4-pro

Official rates per million tokens:

| Model ID | Peak input | Peak cached input | Peak output |
|---|---:|---:|---:|
| deepseek-flash | $0.30 | $0.006 | $1.20 |
| deepseek-v4-pro | $1.32 | $0.044 | $3.96 |

Off-peak rates:

- Input cache miss: 50% of peak rate.
- Input cache hit: 50% of peak rate.
- Output: 50% of peak rate.

Important pricing conditions:

- Peak periods are 01:00–04:00 and 06:00–10:00 UTC,
  Monday to Friday, excluding Chinese public holidays.
- All other periods are off-peak.
- The provider may change prices.

Meterline implementation rule:

The current engine does not calculate time-dependent pricing.
Keep these models unverified until peak/off-peak pricing is supported
or a clearly labelled conservative estimate is implemented.

## 8. Groq

Source:
https://console.groq.com/docs/models

Official production model pricing includes:

| Model ID | Input | Output |
|---|---:|---:|
| openai/gpt-oss-120b | $0.33 | $0.71 |
| openai/gpt-oss-20b | $0.17 | $0.36 |

Important pricing conditions:

- Some models are enterprise-only.
- Some models are preview models.
- Preview models are not recommended for production workloads.
- Model availability and pricing must be checked independently.

Meterline implementation rule:

Do not assign a price to a model marked Contact Sales.
Do not classify a preview model as production-ready.

## 9. Together AI

Source:
https://docs.together.ai/docs/changelog

Official serverless models and prices:

| Model ID | Input | Cached input | Output |
|---|---:|---:|---:|
| deepseek-ai/DeepSeek-V4.1-Flash-1214-fast | $0.48 | $0.0096 | $1.92 |
| deepseek-ai/DeepSeek-V4.1-Flash-1214 | $0.24 | $0.0048 | $0.96 |
| LiquidAI/LFM2.5-8B-A1B | $0.03 | Not listed | $0.12 |

Important pricing conditions:

- These prices are for Together AI hosting.
- They are not direct DeepSeek API prices.
- Model IDs must match the exact Together AI serverless identifier.
- Serverless availability must be checked before enabling a model.

Meterline implementation rule:

Treat Together AI as a separate provider from DeepSeek.
Never reuse a direct provider's price for a hosted model.

## 10. Verification status

The following conditions must be satisfied before enabling
a model for cost calculations:

| Verification item | Required |
|---|---|
| Exact API model ID | Yes |
| Official price source | Yes |
| Input price | Yes |
| Output price | Yes |
| Context window | Yes |
| Cache pricing, if enabled | Yes |
| Batch pricing, if enabled | Yes |
| Pricing conditions represented | Yes |
| Provider availability confirmed | Yes |

`pricingVerified: true` means the model's standard pricing is
verified and accurately represented by the current cost engine.

It does not mean every possible service tier, regional price,
or optional feature is supported.

If the cost engine cannot represent the provider's pricing rules,
the model must remain `pricingVerified: false`.

## 11. Review policy

- Review official provider pricing pages before each release.
- Record the date of the last verification.
- Never silently change historical report pricing.
- Preserve the price assumptions used when a report was created.
- Do not invent missing prices or model identifiers.
- Do not use third-party aggregators as the final authority
  for official provider pricing.
