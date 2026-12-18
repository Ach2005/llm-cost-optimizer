
import { useEffect, useState } from 'react'
import type { ChangeEvent } from 'react'
import { MODEL_CATALOGUE } from '../data/models'
import type { WorkloadLine } from '../types/workload'

const STORAGE_KEY = 'meterline-workloads'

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

    if (!saved) {
      return [createWorkload()]
    }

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
    // Invalid or unavailable saved data falls back to a fresh workload.
  }

  return [createWorkload()]
}

function OptimizerPage() {
  const [workloads, setWorkloads] = useState<WorkloadLine[]>(
    loadSavedWorkloads,
  )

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

  function handleModelChange(
    id: string,
    modelId: string,
  ) {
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
    const freshWorkload = createWorkload()
    setWorkloads([freshWorkload])
  }

  const totalRequests = workloads.reduce(
    (total, workload) => total + workload.monthlyRequests,
    0,
  )

  const formatPercentage = (value: number) =>
    Number((value * 100).toFixed(2))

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
            Tell us which models your application uses and how much
            traffic they handle. We will use this information to
            identify potential cost-saving opportunities.
          </p>
        </header>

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

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">
              Your workloads
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Add one entry for each model and use case.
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
          {workloads.map((workload, index) => {
            const selectedModel = MODEL_CATALOGUE.find(
              (model) => model.id === workload.modelId,
            )

            return (
              <section
                key={workload.id}
                className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-7"
              >
                <div className="mb-6 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                      Workload {index + 1}
                    </p>
                    <h3 className="mt-1 text-lg font-semibold">
                      {workload.modelName}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeWorkload(workload.id)}
                    disabled={workloads.length === 1}
                    className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:border-red-500 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Remove
                  </button>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor={`model-${workload.id}`}
                      className="mb-2 block text-sm font-medium text-slate-300"
                    >
                      Provider and model
                    </label>
                    <select
                      id={`model-${workload.id}`}
                      value={workload.modelId}
                      onChange={(event) =>
                        handleModelChange(
                          workload.id,
                          event.target.value,
                        )
                      }
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white outline-none focus:border-cyan-400"
                    >
                      {MODEL_CATALOGUE.map((model) => (
                        <option key={model.id} value={model.id}>
                          {model.provider.toUpperCase()} — {model.name}
                        </option>
                      ))}
                    </select>

                    {selectedModel?.pricingVerified ? (
                      <p className="mt-2 text-xs text-emerald-400">
                        Pricing verified
                      </p>
                    ) : (
                      <p className="mt-2 text-xs text-amber-400">
                        Pricing not yet verified — excluded from
                        production calculations.
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor={`task-${workload.id}`}
                      className="mb-2 block text-sm font-medium text-slate-300"
                    >
                      Task type
                    </label>
                    <select
                      id={`task-${workload.id}`}
                      value={workload.taskType}
                      onChange={(event) =>
                        updateWorkload(workload.id, {
                          taskType: event.target.value as WorkloadLine['taskType'],
                        })
                      }
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white outline-none focus:border-cyan-400"
                    >
                      {taskOptions.map((option) => (
                        <option
                          key={option.value}
                          value={option.value}
                        >
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor={`requests-${workload.id}`}
                      className="mb-2 block text-sm font-medium text-slate-300"
                    >
                      Monthly requests
                    </label>
                    <input
                      id={`requests-${workload.id}`}
                      type="number"
                      min="0"
                      step="1"
                      value={workload.monthlyRequests}
                      onChange={(event) =>
                        handleNumberChange(
                          workload.id,
                          'monthlyRequests',
                          event,
                        )
                      }
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white outline-none focus:border-cyan-400"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`quality-${workload.id}`}
                      className="mb-2 block text-sm font-medium text-slate-300"
                    >
                      Quality requirement
                    </label>
                    <select
                      id={`quality-${workload.id}`}
                      value={workload.qualityRequirement}
                      onChange={(event) =>
                        updateWorkload(workload.id, {
                          qualityRequirement: event.target.value as WorkloadLine['qualityRequirement'],
                        })
                      }
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white outline-none focus:border-cyan-400"
                    >
                      {qualityOptions.map((option) => (
                        <option
                          key={option.value}
                          value={option.value}
                        >
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor={`input-tokens-${workload.id}`}
                      className="mb-2 block text-sm font-medium text-slate-300"
                    >
                      Average input tokens per request
                    </label>
                    <input
                      id={`input-tokens-${workload.id}`}
                      type="number"
                      min="0"
                      step="1"
                      value={workload.avgInputTokens}
                      onChange={(event) =>
                        handleNumberChange(
                          workload.id,
                          'avgInputTokens',
                          event,
                        )
                      }
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white outline-none focus:border-cyan-400"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`output-tokens-${workload.id}`}
                      className="mb-2 block text-sm font-medium text-slate-300"
                    >
                      Average output tokens per request
                    </label>
                    <input
                      id={`output-tokens-${workload.id}`}
                      type="number"
                      min="0"
                      step="1"
                      value={workload.avgOutputTokens}
                      onChange={(event) =>
                        handleNumberChange(
                          workload.id,
                          'avgOutputTokens',
                          event,
                        )
                      }
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                <div className="my-7 border-t border-slate-800" />

                <div>
                  <h4 className="text-base font-semibold">
                    Optimization opportunities
                  </h4>
                  <p className="mt-1 text-sm text-slate-400">
                    Enter percentages based on your workload estimates.
                    Use zero when you do not know or do not use a feature.
                  </p>

                  <div className="mt-5 grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor={`prefix-${workload.id}`}
                        className="mb-2 block text-sm font-medium text-slate-300"
                      >
                        Requests with a repeated prefix (%)
                      </label>
                      <input
                        id={`prefix-${workload.id}`}
                        type="number"
                        min="0"
                        max="100"
                        value={formatPercentage(
                          workload.repeatedPrefixShare,
                        )}
                        onChange={(event) =>
                          handlePercentageChange(
                            workload.id,
                            'repeatedPrefixShare',
                            event,
                          )
                        }
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white outline-none focus:border-cyan-400"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`cache-hit-${workload.id}`}
                        className="mb-2 block text-sm font-medium text-slate-300"
                      >
                        Cache read / hit share (%)
                      </label>
                      <input
                        id={`cache-hit-${workload.id}`}
                        type="number"
                        min="0"
                        max="100"
                        value={formatPercentage(workload.cacheHitShare)}
                        onChange={(event) =>
                          handlePercentageChange(
                            workload.id,
                            'cacheHitShare',
                            event,
                          )
                        }
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white outline-none focus:border-cyan-400"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`cache-write-${workload.id}`}
                        className="mb-2 block text-sm font-medium text-slate-300"
                      >
                        Cache write share (%)
                      </label>
                      <input
                        id={`cache-write-${workload.id}`}
                        type="number"
                        min="0"
                        max="100"
                        value={formatPercentage(workload.cacheWriteShare)}
                        onChange={(event) =>
                          handlePercentageChange(
                            workload.id,
                            'cacheWriteShare',
                            event,
                          )
                        }
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white outline-none focus:border-cyan-400"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`batch-${workload.id}`}
                        className="mb-2 block text-sm font-medium text-slate-300"
                      >
                        Requests eligible for batch processing (%)
                      </label>
                      <input
                        id={`batch-${workload.id}`}
                        type="number"
                        min="0"
                        max="100"
                        value={formatPercentage(
                          workload.batchEligibleShare,
                        )}
                        onChange={(event) =>
                          handlePercentageChange(
                            workload.id,
                            'batchEligibleShare',
                            event,
                          )
                        }
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white outline-none focus:border-cyan-400"
                      />
                    </div>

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
                          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white outline-none focus:border-cyan-400"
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

                  {workload.cacheHitShare +
                    workload.cacheWriteShare >
                    workload.repeatedPrefixShare && (
                    <p className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-300">
                      Cache read and write shares together cannot exceed
                      the repeated-prefix share. Please adjust these values.
                    </p>
                  )}
                </div>
              </section>
            )
          })}
        </div>

        <section className="mt-6 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">Your workload is saved locally</p>
              <p className="mt-1 text-sm text-slate-400">
                Your entries are saved in this browser and restored
                when you return on this device.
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
            The current model catalogue contains provisional, unverified
            prices. We are keeping cost calculations blocked until the
            pricing data is verified. Your workload inputs are still
            saved and ready for the next stage.
          </p>
        </div>
      </div>
    </main>
  )
}

export default OptimizerPage
