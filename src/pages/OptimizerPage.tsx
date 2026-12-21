
import { useEffect, useState } from 'react'
import type { ChangeEvent } from 'react'
import { useNavigate } from 'react-router-dom'

import { MODEL_CATALOGUE } from '../data/models'
import {
  generateWorkloadFromDescription,
  IntakeError,
} from '../services/intakeService'
import { calculateTotalWorkloadCost } from '../services/costCalculationService'
import { optimizeWorkloadCost } from '../services/optimizationService'
import { saveCostReport } from '../services/reportStorageService'
import type { WorkloadLine } from '../types/workload'

const STORAGE_KEY = 'meterline-workloads'

const inputClass =
  'w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white outline-none focus:border-cyan-400'

const taskOptions = [
  { value: 'chat', label: 'Chat / Conversation' },
  { value: 'classification', label: 'Classification / Extraction' },
  { value: 'summarization', label: 'Summarisation' },
  { value: 'code-generation', label: 'Code generation' },
  { value: 'rag', label: 'RAG / Question answering' },
  { value: 'agentic', label: 'Agentic / Multi-step' },
] as const

const qualityOptions = [
  { value: 'frontier', label: 'Frontier — highest quality' },
  { value: 'good-enough', label: 'Good enough — balanced' },
  { value: 'cheapest', label: 'Cheapest — cost first' },
] as const

function createWorkload(): WorkloadLine {
  const firstModel = MODEL_CATALOGUE[0]

  return {
    id: crypto.randomUUID(),
    provider: firstModel.provider,
    modelId: firstModel.id,
    modelName: firstModel.name,
    monthlyRequests: 10000,
    avgInputTokens: 1000,
    avgOutputTokens: 500,
    taskType: 'chat',
    qualityRequirement: 'good-enough',
    repeatedPrefixShare: 0,
    cacheHitShare: 0,
    cacheWriteShare: 0,
    batchEligibleShare: 0,
  }
}

function loadSavedWorkloads(): WorkloadLine[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return [createWorkload()]

    const parsed: unknown = JSON.parse(saved)

    if (
      Array.isArray(parsed) &&
      parsed.length > 0 &&
      parsed.every(
        (item) =>
          typeof item === 'object' &&
          item !== null &&
          typeof item.id === 'string' &&
          typeof item.modelId === 'string',
      )
    ) {
      return parsed as WorkloadLine[]
    }
  } catch {
    // Invalid saved data falls back to a fresh workload.
  }

  return [createWorkload()]
}

function OptimizerPage() {
  const navigate = useNavigate()

  const [workloads, setWorkloads] = useState<WorkloadLine[]>(
    loadSavedWorkloads,
  )
  const [description, setDescription] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [isCalculating, setIsCalculating] = useState(false)
  const [useCommittedCapacity, setUseCommittedCapacity] = useState(false)

  const [aiError, setAiError] = useState('')
  const [calculationError, setCalculationError] = useState('')
  const [aiNotice, setAiNotice] = useState('')

  const [pendingWorkloads, setPendingWorkloads] = useState<
    WorkloadLine[] | null
  >(null)

  const [clarificationQuestion, setClarificationQuestion] =
    useState<string | null>(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(workloads))
  }, [workloads])

  function updateWorkload(
    id: string,
    updates: Partial<WorkloadLine>,
  ) {
    setWorkloads((current) =>
      current.map((workload) =>
        workload.id === id
          ? { ...workload, ...updates }
          : workload,
      ),
    )
  }

  function handleModelChange(id: string, modelId: string) {
    const selectedModel = MODEL_CATALOGUE.find(
      (model) => model.id === modelId,
    )

    if (!selectedModel) return

    updateWorkload(id, {
      modelId: selectedModel.id,
      modelName: selectedModel.name,
      provider: selectedModel.provider,
    })
  }

  function handleNumberChange(
    id: string,
    field: 'monthlyRequests' | 'avgInputTokens' | 'avgOutputTokens',
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const value = Number(event.target.value)

    updateWorkload(id, {
      [field]: Number.isFinite(value) ? Math.max(0, value) : 0,
    })
  }

  function handlePercentageChange(
    id: string,
    field:
      | 'repeatedPrefixShare'
      | 'cacheHitShare'
      | 'cacheWriteShare'
      | 'batchEligibleShare',
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const percentage = Number(event.target.value)

    updateWorkload(id, {
      [field]: Math.min(100, Math.max(0, percentage)) / 100,
    })
  }

  async function handleGenerate() {
    setAiError('')
    setAiNotice('')
    setClarificationQuestion(null)
    setPendingWorkloads(null)
    setIsGenerating(true)

    try {
      const result = await generateWorkloadFromDescription(description)

      setPendingWorkloads(result.workloads)
      setClarificationQuestion(result.clarificationQuestion)

      setAiNotice(
        result.clarificationNeeded
          ? 'The AI needs clarification. Review the question and inferred values before applying.'
          : 'Review every inferred value before applying these workloads.',
      )
    } catch (error) {
      setAiError(
        error instanceof IntakeError
          ? error.message
          : 'Something went wrong while generating the workload.',
      )
    } finally {
      setIsGenerating(false)
    }
  }

  function applyGeneratedWorkloads(mode: 'replace' | 'append') {
    if (!pendingWorkloads) return

    if (mode === 'replace') {
      setWorkloads(pendingWorkloads)
    } else {
      setWorkloads((current) => [...current, ...pendingWorkloads])
    }

    setPendingWorkloads(null)
    setAiNotice('AI-generated workloads added. Review and edit them before calculating.')
    setAiError('')
  }

  function addWorkload() {
    setWorkloads((current) => [...current, createWorkload()])
  }

  function removeWorkload(id: string) {
    setWorkloads((current) => {
      if (current.length <= 1) return current
      return current.filter((workload) => workload.id !== id)
    })
  }

  function resetWorkloads() {
    setWorkloads([createWorkload()])
    setCalculationError('')
  }

  function validateInputs(): string | null {
    if (workloads.length === 0) {
      return 'Add at least one workload before calculating.'
    }

    for (const workload of workloads) {
      if (
        !Number.isFinite(workload.monthlyRequests) ||
        workload.monthlyRequests <= 0 ||
        !Number.isFinite(workload.avgInputTokens) ||
        workload.avgInputTokens < 0 ||
        !Number.isFinite(workload.avgOutputTokens) ||
        workload.avgOutputTokens < 0
      ) {
        return `Check the request count and token values for ${workload.modelName}. Monthly requests must be greater than zero.`
      }

      const model = MODEL_CATALOGUE.find(
        (item) => item.id === workload.modelId,
      )

      if (!model) {
        return `The selected model ${workload.modelName} is no longer in the catalogue. Select another model.`
      }

      if (!model.pricingVerified) {
        return `Pricing for ${model.name} has not been verified. Select a model with verified pricing before calculating.`
      }

      if (
        workload.cacheHitShare + workload.cacheWriteShare >
        workload.repeatedPrefixShare + 1e-9
      ) {
        return `Cache read and write shares exceed the repeated-prefix share for ${model.name}.`
      }

      if (
        workload.cacheHitShare > 0 ||
        workload.cacheWriteShare > 0
      ) {
        if (model.pricing.cachingSupported !== true) {
          return `Caching is not verified for ${model.name}. Disable caching or select another model.`
        }
      }

      if (workload.batchEligibleShare > 0) {
        if (model.pricing.batchSupported !== true) {
          return `Batch processing is not verified for ${model.name}. Disable batch processing or select another model.`
        }

        if (
          model.pricing.batchInputPerMillion === undefined ||
          model.pricing.batchOutputPerMillion === undefined
        ) {
          return `Batch input/output prices are missing for ${model.name}. The calculation cannot safely estimate batch savings.`
        }
      }
    }

    return null
  }

  function handleCalculate() {
    setCalculationError('')

    const validationError = validateInputs()

    if (validationError) {
      setCalculationError(validationError)
      return
    }

    setIsCalculating(true)

    try {
      const baseline = calculateTotalWorkloadCost(
        workloads,
        MODEL_CATALOGUE,
      )

      const optimization = optimizeWorkloadCost(
        workloads,
        MODEL_CATALOGUE,
        { useCommittedCapacity },
      )

      const reportId = crypto.randomUUID()

      saveCostReport({
        id: reportId,
        createdAt: new Date().toISOString(),
        workloads,
        baseline,
        optimization,
      })

      navigate(`/report/${reportId}`)
    } catch (error) {
      setCalculationError(
        error instanceof Error
          ? error.message
          : 'Unable to calculate workload costs. Check your inputs and try again.',
      )
    } finally {
      setIsCalculating(false)
    }
  }

  const totalRequests = workloads.reduce(
    (total, workload) => total + workload.monthlyRequests,
    0,
  )

  const formatPercentage = (value: number) =>
    Number((value * 100).toFixed(2))

  function renderWorkloadCard(
    workload: WorkloadLine,
    index: number,
    isPreview = false,
  ) {
    const selectedModel = MODEL_CATALOGUE.find(
      (model) => model.id === workload.modelId,
    )

    const isInferred = (field: string) =>
      workload.inferredFields?.includes(field) ?? false

    const inferredLabel = (field: string) =>
      isInferred(field) ? (
        <span className="ml-2 rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-xs text-cyan-300">
          AI inferred — review
        </span>
      ) : null

    return (
      <section
        key={workload.id}
        className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-7"
      >
        <div className="mb-6 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
              {isPreview ? 'AI preview' : `Workload ${index + 1}`}
            </p>
            <h3 className="mt-1 text-lg font-semibold">
              {workload.modelName}
            </h3>
          </div>

          {!isPreview && (
            <button
              type="button"
              onClick={() => removeWorkload(workload.id)}
              disabled={workloads.length === 1}
              className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:border-red-500 hover:text-red-400 disabled:opacity-40"
            >
              Remove
            </button>
          )}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor={`model-${isPreview ? 'preview-' : ''}${workload.id}`}
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Provider and model {inferredLabel('modelId')}
            </label>
            <select
              id={`model-${isPreview ? 'preview-' : ''}${workload.id}`}
              value={workload.modelId}
              onChange={(event) =>
                handleModelChange(workload.id, event.target.value)
              }
              className={inputClass}
            >
              {MODEL_CATALOGUE.map((model) => (
                <option key={model.id} value={model.id}>
                  {model.provider.toUpperCase()} — {model.name}
                  {!model.pricingVerified ? ' (unverified pricing)' : ''}
                </option>
              ))}
            </select>

            {selectedModel?.pricingVerified ? (
              <p className="mt-2 text-xs text-emerald-400">
                Pricing verified
              </p>
            ) : (
              <p className="mt-2 text-xs text-amber-400">
                Pricing not verified — calculations are blocked.
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor={`task-${isPreview ? 'preview-' : ''}${workload.id}`}
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Task type {inferredLabel('taskType')}
            </label>
            <select
              id={`task-${isPreview ? 'preview-' : ''}${workload.id}`}
              value={workload.taskType}
              onChange={(event) =>
                updateWorkload(workload.id, {
                  taskType: event.target.value as WorkloadLine['taskType'],
                })
              }
              className={inputClass}
            >
              {taskOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor={`requests-${isPreview ? 'preview-' : ''}${workload.id}`}
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Monthly requests {inferredLabel('monthlyRequests')}
            </label>
            <input
              id={`requests-${isPreview ? 'preview-' : ''}${workload.id}`}
              type="number"
              min="1"
              step="1"
              value={workload.monthlyRequests}
              onChange={(event) =>
                handleNumberChange(workload.id, 'monthlyRequests', event)
              }
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor={`quality-${isPreview ? 'preview-' : ''}${workload.id}`}
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Quality requirement {inferredLabel('qualityRequirement')}
            </label>
            <select
              id={`quality-${isPreview ? 'preview-' : ''}${workload.id}`}
              value={workload.qualityRequirement}
              onChange={(event) =>
                updateWorkload(workload.id, {
                  qualityRequirement: event.target.value as WorkloadLine['qualityRequirement'],
                })
              }
              className={inputClass}
            >
              {qualityOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor={`input-tokens-${isPreview ? 'preview-' : ''}${workload.id}`}
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Average input tokens {inferredLabel('avgInputTokens')}
            </label>
            <input
              id={`input-tokens-${isPreview ? 'preview-' : ''}${workload.id}`}
              type="number"
              min="0"
              value={workload.avgInputTokens}
              onChange={(event) =>
                handleNumberChange(workload.id, 'avgInputTokens', event)
              }
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor={`output-tokens-${isPreview ? 'preview-' : ''}${workload.id}`}
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Average output tokens {inferredLabel('avgOutputTokens')}
            </label>
            <input
              id={`output-tokens-${isPreview ? 'preview-' : ''}${workload.id}`}
              type="number"
              min="0"
              value={workload.avgOutputTokens}
              onChange={(event) =>
                handleNumberChange(workload.id, 'avgOutputTokens', event)
              }
              className={inputClass}
            />
          </div>
        </div>

        <div className="my-7 border-t border-slate-800" />

        <h4 className="text-base font-semibold">
          Optimization opportunities
        </h4>
        <p className="mt-1 text-sm text-slate-400">
          Enter percentages based on your workload estimates.
        </p>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {([
            ['repeatedPrefixShare', 'Requests with a repeated prefix (%)'],
            ['cacheHitShare', 'Cache read / hit share (%)'],
            ['cacheWriteShare', 'Cache write share (%)'],
            ['batchEligibleShare', 'Batch-eligible requests (%)'],
          ] as const).map(([field, label]) => (
            <div key={field}>
              <label
                htmlFor={`${field}-${isPreview ? 'preview-' : ''}${workload.id}`}
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                {label} {inferredLabel(field)}
              </label>
              <input
                id={`${field}-${isPreview ? 'preview-' : ''}${workload.id}`}
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={formatPercentage(workload[field])}
                onChange={(event) =>
                  handlePercentageChange(workload.id, field, event)
                }
                className={inputClass}
              />
            </div>
          ))}

          {workload.cacheWriteShare > 0 && (
            <div>
              <label
                htmlFor={`cache-duration-${isPreview ? 'preview-' : ''}${workload.id}`}
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Cache write duration
              </label>
              <select
                id={`cache-duration-${isPreview ? 'preview-' : ''}${workload.id}`}
                value={workload.cacheWriteDuration ?? ''}
                onChange={(event) =>
                  updateWorkload(workload.id, {
                    cacheWriteDuration: event.target.value as WorkloadLine['cacheWriteDuration'],
                  })
                }
                className={inputClass}
              >
                <option value="" disabled>
                  Select duration
                </option>
                <option value="5m">5 minutes</option>
                <option value="1h">1 hour</option>
                <option value="30m">30 minutes</option>
                <option value="12h">12 hours</option>
              </select>
            </div>
          )}
        </div>

        {workload.cacheHitShare + workload.cacheWriteShare >
          workload.repeatedPrefixShare + 1e-9 && (
          <p className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-300">
            Cache read and write shares together cannot exceed the repeated-prefix share.
          </p>
        )}
      </section>
    )
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-10">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-cyan-400">
            Meterline / Cost optimizer
          </p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Describe your LLM workload
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
            Describe how your application uses language models. Meterline
            can turn your description into structured workload inputs for review.
          </p>
        </header>

        <section className="mb-8 rounded-2xl border border-cyan-500/30 bg-slate-900 p-5 sm:p-7">
          <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
            AI-powered intake
          </p>
          <h2 className="mt-2 text-xl font-semibold">
            Describe your workload in plain English
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Example: We process 50,000 customer support chats each month.
            Each request uses around 1,500 input tokens and 300 output tokens.
          </p>

          <label
            htmlFor="workload-description"
            className="mb-2 mt-5 block text-sm font-medium text-slate-300"
          >
            Workload description
          </label>
          <textarea
            id="workload-description"
            rows={5}
            maxLength={4000}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Explain what your application does, its monthly request volume, models, token usage, and quality needs..."
            className={`${inputClass} resize-y`}
          />

          <div className="mt-2 flex justify-between text-xs text-slate-500">
            <span>Do not include API keys or confidential data.</span>
            <span>{description.length}/4000</span>
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            disabled={isGenerating || !description.trim()}
            className="mt-5 rounded-xl bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-300 disabled:opacity-50"
          >
            {isGenerating ? 'Generating workload...' : 'Generate with AI'}
          </button>

          {isGenerating && (
            <p className="mt-3 text-sm text-cyan-300">
              Structuring your workload. This may take a few seconds.
            </p>
          )}

          {aiError && (
            <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
              <p className="font-semibold">AI intake unavailable</p>
              <p className="mt-1">{aiError}</p>
              <p className="mt-2 text-xs text-slate-400">
                Continue using the manual workload form below.
              </p>
            </div>
          )}

          {aiNotice && !aiError && (
            <p className="mt-4 rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-4 text-sm text-cyan-200">
              {aiNotice}
            </p>
          )}

          {clarificationQuestion && (
            <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                Clarification requested
              </p>
              <p className="mt-2 text-sm text-slate-200">
                {clarificationQuestion}
              </p>
            </div>
          )}
        </section>

        {pendingWorkloads && (
          <section className="mb-8 rounded-2xl border border-cyan-500/30 bg-slate-900 p-5 sm:p-7">
            <h2 className="text-xl font-semibold">
              AI-generated workload preview
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Review every inferred value. These are suggestions, not verified telemetry.
            </p>

            <div className="pointer-events-none mt-5 space-y-5">
              {pendingWorkloads.map((workload, index) =>
                renderWorkloadCard(workload, index, true),
              )}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => applyGeneratedWorkloads('replace')}
                className="rounded-xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950"
              >
                Replace current workloads
              </button>
              <button
                type="button"
                onClick={() => applyGeneratedWorkloads('append')}
                className="rounded-xl border border-slate-600 px-4 py-3 text-sm text-slate-200"
              >
                Add to current workloads
              </button>
              <button
                type="button"
                onClick={() => {
                  setPendingWorkloads(null)
                  setClarificationQuestion(null)
                  setAiNotice('')
                }}
                className="rounded-xl border border-slate-700 px-4 py-3 text-sm text-slate-400"
              >
                Discard preview
              </button>
            </div>
          </section>
        )}

        <section className="mb-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Workload entries</p>
            <p className="mt-2 text-3xl font-semibold">{workloads.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Total monthly requests</p>
            <p className="mt-2 text-3xl font-semibold">
              {totalRequests.toLocaleString('en-US')}
            </p>
          </div>
        </section>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Your workloads</h2>
            <p className="mt-1 text-sm text-slate-400">
              Add one entry for each model and use case.
            </p>
          </div>
          <button
            type="button"
            onClick={addWorkload}
            className="rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-950"
          >
            + Add workload
          </button>
        </div>

        <div className="space-y-6">
          {workloads.map((workload, index) =>
            renderWorkloadCard(workload, index),
          )}
        </div>

        <section className="mt-6 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={useCommittedCapacity}
              onChange={(event) =>
                setUseCommittedCapacity(event.target.checked)
              }
              className="mt-1 h-4 w-4 accent-cyan-400"
            />
            <span>
              <span className="font-semibold">
                Include committed-capacity discount
              </span>
              <span className="mt-1 block text-sm text-slate-400">
                Model an additional 20% discount on eligible optimized spend.
                This is an assumption, not a provider quote.
              </span>
            </span>
          </label>
        </section>

        {calculationError && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200"
          >
            <p className="font-semibold">Unable to calculate costs</p>
            <p className="mt-1">{calculationError}</p>
          </div>
        )}

        <section className="mt-6 rounded-2xl border border-cyan-500/30 bg-slate-900 p-5 sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold">
                Ready to analyze your costs?
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Calculate your current spend and supported optimization savings.
              </p>
            </div>

            <button
              type="button"
              onClick={handleCalculate}
              disabled={isCalculating || isGenerating}
              className="rounded-xl bg-cyan-400 px-6 py-3 font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isCalculating ? 'Calculating...' : 'Calculate costs'}
            </button>
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">Your workload is saved locally</p>
              <p className="mt-1 text-sm text-slate-400">
                Entries are restored when you return using this browser.
              </p>
            </div>
            <button
              type="button"
              onClick={resetWorkloads}
              className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:text-white"
            >
              Reset workloads
            </button>
          </div>
        </section>
      </div>
    </main>
  )
}

export default OptimizerPage
