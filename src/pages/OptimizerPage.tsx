
import { useEffect, useState } from 'react'
import type { ChangeEvent } from 'react'
import { MODEL_CATALOGUE } from '../data/models'
import {
  generateWorkloadFromDescription,
  IntakeError,
} from '../services/intakeService'
import {
  loadWorkloads,
  saveWorkloads,
  isModelInCatalogue,
} from '../services/workloadStorageService'
import type { WorkloadLine } from '../types/workload'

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
  const result = loadWorkloads()

  return result.workloads.length > 0
    ? result.workloads
    : [createWorkload()]
}

function OptimizerPage() {
  const [workloads, setWorkloads] = useState<WorkloadLine[]>(
    loadSavedWorkloads,
  )
  const [description, setDescription] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [aiError, setAiError] = useState('')
  const [aiNotice, setAiNotice] = useState('')
  const [pendingWorkloads, setPendingWorkloads] = useState<
    WorkloadLine[] | null
  >(null)
  const [clarificationQuestion, setClarificationQuestion] =
    useState<string | null>(null)

  useEffect(() => {
    saveWorkloads(workloads)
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
    field:
      | 'monthlyRequests'
      | 'avgInputTokens'
      | 'avgOutputTokens',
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

      if (result.clarificationNeeded) {
        setAiNotice(
          'The AI needs clarification. Review the question and check all inferred values before applying these workloads.',
        )
      } else {
        setAiNotice(
          'AI generated a workload preview. Review every inferred value before applying it.',
        )
      }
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
      setWorkloads((current) => [
        ...current,
        ...pendingWorkloads,
      ])
    }

    setPendingWorkloads(null)
    setAiNotice(
      'The AI-generated workloads have been added to your form. Review and edit them before proceeding.',
    )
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

  function clearSavedWorkloads() {
    setWorkloads([createWorkload()])
  }

  function discardPreview() {
    setPendingWorkloads(null)
    setClarificationQuestion(null)
    setAiNotice('')
  }

  const totalRequests = workloads.reduce(
    (total, workload) => total + workload.monthlyRequests,
    0,
  )

  const legacyWorkloadCount = workloads.filter(
    (workload) => !isModelInCatalogue(workload.modelId),
  ).length

  const hasLegacyModels = legacyWorkloadCount > 0

  const unverifiedWorkloadCount = workloads.filter((workload) => {
    const model = MODEL_CATALOGUE.find(
      (item) => item.id === workload.modelId,
    )
    return !model || !model.pricingVerified
  }).length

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

    const hasLegacyModel = !isModelInCatalogue(workload.modelId)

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
              className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:border-red-500 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-40"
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
              Provider and model
              {inferredLabel('modelId')}
            </label>

            <select
              id={`model-${isPreview ? 'preview-' : ''}${workload.id}`}
              value={workload.modelId}
              onChange={(event) =>
                handleModelChange(workload.id, event.target.value)
              }
              className={inputClass}
            >
              {hasLegacyModel && (
                <option value={workload.modelId}>
                  {workload.provider.toUpperCase()} — {workload.modelName} (legacy model)
                </option>
              )}

              {MODEL_CATALOGUE.map((model) => (
                <option key={model.id} value={model.id}>
                  {model.provider.toUpperCase()} — {model.name}
                </option>
              ))}
            </select>

            {hasLegacyModel ? (
              <div className="mt-3 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3">
                <p className="text-sm font-semibold text-amber-300">
                  Legacy model — replacement required
                </p>
                <p className="mt-1 text-xs leading-5 text-amber-200">
                  Your original workload values are preserved. Select a
                  current model to continue with cost analysis.
                </p>
              </div>
            ) : selectedModel?.pricingVerified ? (
              <p className="mt-2 text-xs text-emerald-400">
                Pricing verified
              </p>
            ) : (
              <p className="mt-2 text-xs text-amber-400">
                Pricing not yet verified — excluded from production calculations.
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor={`task-${isPreview ? 'preview-' : ''}${workload.id}`}
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Task type
              {inferredLabel('taskType')}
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
              Monthly requests
              {inferredLabel('monthlyRequests')}
            </label>
            <input
              id={`requests-${isPreview ? 'preview-' : ''}${workload.id}`}
              type="number"
              min="0"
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
              Quality requirement
              {inferredLabel('qualityRequirement')}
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
              Average input tokens per request
              {inferredLabel('avgInputTokens')}
            </label>
            <input
              id={`input-tokens-${isPreview ? 'preview-' : ''}${workload.id}`}
              type="number"
              min="0"
              step="1"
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
              Average output tokens per request
              {inferredLabel('avgOutputTokens')}
            </label>
            <input
              id={`output-tokens-${isPreview ? 'preview-' : ''}${workload.id}`}
              type="number"
              min="0"
              step="1"
              value={workload.avgOutputTokens}
              onChange={(event) =>
                handleNumberChange(workload.id, 'avgOutputTokens', event)
              }
              className={inputClass}
            />
          </div>
        </div>

        <div className="my-7 border-t border-slate-800" />

        <div>
          <h4 className="text-base font-semibold">
            Optimization opportunities
          </h4>
          <p className="mt-1 text-sm text-slate-400">
            Enter percentages based on workload estimates. Use zero when unknown or unused.
          </p>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            {([
              ['repeatedPrefixShare', 'Requests with a repeated prefix (%)'],
              ['cacheHitShare', 'Cache read / hit share (%)'],
              ['cacheWriteShare', 'Cache write share (%)'],
              ['batchEligibleShare', 'Requests eligible for batch processing (%)'],
            ] as const).map(([field, label]) => (
              <div key={field}>
                <label
                  htmlFor={`${field}-${isPreview ? 'preview-' : ''}${workload.id}`}
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  {label}
                  {inferredLabel(field)}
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
                  htmlFor={`cache-duration-${workload.id}`}
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Cache write duration
                </label>
                <select
                  id={`cache-duration-${workload.id}`}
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
        </div>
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
            Describe how your application uses language models. Meterline can turn your description into structured workload inputs for review.
          </p>
        </header>

        <section className="mb-8 rounded-2xl border border-cyan-500/30 bg-slate-900 p-5 sm:p-7">
          <div className="mb-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
              AI-powered intake
            </p>
            <h2 className="mt-2 text-xl font-semibold">
              Describe your workload in plain English
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Example: We process 50,000 customer support chats each month using GPT-4.1. Each request uses around 1,500 input tokens and 300 output tokens. We need good-enough quality.
            </p>
          </div>

          <label
            htmlFor="workload-description"
            className="mb-2 block text-sm font-medium text-slate-300"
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
            className="mt-5 rounded-xl bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isGenerating ? 'Generating workload...' : 'Generate with AI'}
          </button>

          {isGenerating && (
            <p className="mt-3 text-sm text-cyan-300">
              Asking the AI to structure your workload. This may take a few seconds.
            </p>
          )}

          {aiError && (
            <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
              <p className="text-sm font-medium text-amber-300">
                AI intake unavailable
              </p>
              <p className="mt-1 text-sm text-slate-300">{aiError}</p>
              <p className="mt-2 text-xs text-slate-400">
                You can continue using the manual workload form below. Your existing entries are preserved.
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
            <div className="mb-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                Review before applying
              </p>
              <h2 className="mt-2 text-xl font-semibold">
                AI-generated workload preview
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                Check every value. Fields marked AI inferred need particular attention. These are suggestions, not verified telemetry.
              </p>
            </div>

            <div className="pointer-events-none space-y-5">
              {pendingWorkloads.map((workload, index) =>
                renderWorkloadCard(workload, index, true),
              )}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => applyGeneratedWorkloads('replace')}
                className="rounded-xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-300"
              >
                Replace current workloads
              </button>
              <button
                type="button"
                onClick={() => applyGeneratedWorkloads('append')}
                className="rounded-xl border border-slate-600 px-4 py-3 text-sm font-medium text-slate-200 hover:border-cyan-400"
              >
                Add to current workloads
              </button>
              <button
                type="button"
                onClick={discardPreview}
                className="rounded-xl border border-slate-700 px-4 py-3 text-sm text-slate-400 hover:text-white"
              >
                Discard preview
              </button>
            </div>
          </section>
        )}

        <section className="mb-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Workload entries</p>
            <p className="mt-2 text-3xl font-semibold">
              {workloads.length}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">
              Total monthly requests
            </p>
            <p className="mt-2 text-3xl font-semibold">
              {totalRequests.toLocaleString('en-US')}
            </p>
          </div>
        </section>

        {hasLegacyModels && (
          <section
            role="alert"
            className="mb-6 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4"
          >
            <p className="font-semibold text-amber-300">
              {legacyWorkloadCount} workload
              {legacyWorkloadCount === 1 ? '' : 's'} need a model update
            </p>
            <p className="mt-1 text-sm leading-6 text-amber-200">
              Older model IDs were found in your saved workloads. Your
              request counts and token estimates have been preserved.
              Select a current model in each affected entry before
              proceeding to cost analysis.
            </p>
          </section>
        )}

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Your workloads</h2>
            <p className="mt-1 text-sm text-slate-400">
              Review and edit each entry. Add one entry for each model and use case.
            </p>
          </div>
          <button
            type="button"
            onClick={addWorkload}
            className="rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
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
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">
                Your workload is saved locally
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Entries are saved in this browser and restored when you return on this device.
              </p>
            </div>
            <button
              type="button"
              onClick={clearSavedWorkloads}
              className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-slate-500 hover:text-white"
            >
              Reset workloads
            </button>
          </div>
        </section>

        <div className="mt-8 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5">
          <p className="font-semibold text-amber-300">
            Cost analysis is not enabled yet
          </p>
          <p className="mt-2 text-sm leading-6 text-slate-300">
            Cost calculations remain blocked while model pricing is
            unverified. Your workload inputs are saved and ready for
            the next stage.
          </p>
          {hasLegacyModels && (
            <p className="mt-3 text-sm font-medium text-amber-300">
              Update all legacy models before cost analysis can proceed.
            </p>
          )}
          {!hasLegacyModels && unverifiedWorkloadCount > 0 && (
            <p className="mt-3 text-sm text-amber-300">
              {unverifiedWorkloadCount} workload
              {unverifiedWorkloadCount === 1 ? '' : 's'} currently use
              models whose pricing is not verified.
            </p>
          )}
        </div>
      </div>
    </main>
  )
}

export default OptimizerPage
