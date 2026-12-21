
import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { loadCostReport } from '../services/reportStorageService'

const currency = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(value)

function MetricCard({
  label,
  value,
  description,
}: {
  label: string
  value: string
  description: string
}) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-3 text-2xl font-bold text-white">{value}</p>
      <p className="mt-2 text-xs text-slate-500">{description}</p>
    </section>
  )
}

function ResultsPage() {
  const { reportId } = useParams<{ reportId: string }>()

  const report = useMemo(
    () => (reportId ? loadCostReport(reportId) : null),
    [reportId],
  )

  if (!report) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-6 text-white">
        <h1 className="text-3xl font-bold">Report not found</h1>
        <p className="mt-3 text-center text-slate-400">
          This report may have expired or the link may be incorrect.
        </p>
        <Link
          to="/optimizer"
          className="mt-6 rounded-xl bg-cyan-400 px-5 py-3 font-semibold text-slate-950"
        >
          Back to optimizer
        </Link>
      </main>
    )
  }

  const { baseline, optimization } = report

  const levers = [
    {
      label: 'Batch processing',
      value: optimization.totalBatchSavings,
    },
    {
      label: 'Cache reads',
      value: optimization.totalCacheReadSavings,
    },
    {
      label: 'Cache write cost',
      value: -optimization.totalCacheWriteCost,
    },
    {
      label: 'Committed capacity',
      value: optimization.totalCommittedCapacitySavings,
    },
  ]

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-white sm:px-6">
      <div className="mx-auto max-w-6xl">
        <header className="mb-10 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-cyan-400">
              Meterline / Cost report
            </p>
            <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
              Your LLM cost analysis
            </h1>
            <p className="mt-3 text-sm text-slate-400">
              Generated {new Date(report.createdAt).toLocaleString()}
            </p>
          </div>

          <Link
            to="/optimizer"
            className="rounded-xl border border-slate-700 px-4 py-3 text-sm font-medium text-slate-200 hover:border-cyan-400"
          >
            Edit workloads
          </Link>
        </header>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            label="Current monthly spend"
            value={currency(baseline.totalMonthlyCost)}
            description="Estimated cost using your current models"
          />
          <MetricCard
            label="Optimized monthly spend"
            value={currency(optimization.optimizedMonthlyCost)}
            description="After supported optimization levers"
          />
          <MetricCard
            label="Monthly savings"
            value={currency(optimization.totalMonthlySavings)}
            description={`${optimization.monthlySavingsPercentage.toFixed(1)}% estimated reduction`}
          />
          <MetricCard
            label="Annual savings"
            value={currency(optimization.annualSavings)}
            description="Projected over 12 months"
          />
        </section>

        <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold">Savings breakdown</h2>
          <p className="mt-2 text-sm text-slate-400">
            The calculation applies batch processing first, then caching,
            then committed capacity. Overlapping traffic is handled by the
            optimization engine.
          </p>

          <div className="mt-6 space-y-4">
            {levers.map((lever) => (
              <div
                key={lever.label}
                className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3"
              >
                <span className="text-sm text-slate-300">
                  {lever.label}
                </span>
                <span
                  className={`font-semibold tabular-nums ${
                    lever.value >= 0 ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {currency(lever.value)}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-5 flex justify-between gap-3">
            <span className="font-semibold">Total monthly savings</span>
            <span className="font-bold text-emerald-400">
              {currency(optimization.totalMonthlySavings)}
            </span>
          </div>
        </section>

        <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold">Workload breakdown</h2>
          <p className="mt-2 text-sm text-slate-400">
            Compare the current and optimized cost for each workload.
          </p>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="text-slate-400">
                <tr className="border-b border-slate-700">
                  <th className="py-3 pr-4">Model</th>
                  <th className="py-3 pr-4">Current cost</th>
                  <th className="py-3 pr-4">Optimized cost</th>
                  <th className="py-3">Savings</th>
                </tr>
              </thead>
              <tbody>
                {optimization.breakdown.map((item) => (
                  <tr
                    key={item.workloadId}
                    className="border-b border-slate-800"
                  >
                    <td className="py-4 pr-4 font-medium">
                      {item.modelName}
                    </td>
                    <td className="py-4 pr-4">
                      {currency(item.baselineCost)}
                    </td>
                    <td className="py-4 pr-4">
                      {currency(item.optimizedCost)}
                    </td>
                    <td className="py-4 font-semibold text-emerald-400">
                      {currency(item.baselineCost - item.optimizedCost)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-8 rounded-2xl border border-cyan-500/20 bg-cyan-500/5 p-6">
          <h2 className="text-lg font-semibold">How to interpret this report</h2>
          <p className="mt-2 text-sm leading-6 text-slate-300">
            These are estimates based on the workload volumes, token usage,
            pricing and optimization assumptions you entered. Actual bills
            can differ because of provider-specific billing conditions,
            taxes, infrastructure and changes in usage.
          </p>
          <p className="mt-3 text-sm leading-6 text-slate-400">
            Model downgrading and intelligent routing are not included in
            this version of the calculation.
          </p>
        </section>

        <footer className="mt-8 border-t border-slate-800 pt-5 text-xs text-slate-500">
          Report ID: {report.id}
        </footer>
      </div>
    </main>
  )
}

export default ResultsPage
