
import type { WorkloadLine } from '../types/workload'
import { calculateTotalWorkloadCost } from './costCalculationService'
import { optimizeWorkloadCost } from './optimizationService'

export type StoredCostReport = {
  id: string
  createdAt: string
  workloads: WorkloadLine[]
  baseline: ReturnType<typeof calculateTotalWorkloadCost>
  optimization: ReturnType<typeof optimizeWorkloadCost>
}

const REPORT_STORAGE_PREFIX = 'meterline-report-'

export function saveCostReport(report: StoredCostReport): void {
  localStorage.setItem(
    `${REPORT_STORAGE_PREFIX}${report.id}`,
    JSON.stringify(report),
  )
}

export function loadCostReport(reportId: string): StoredCostReport | null {
  try {
    const saved = localStorage.getItem(
      `${REPORT_STORAGE_PREFIX}${reportId}`,
    )

    if (!saved) return null

    const parsed: unknown = JSON.parse(saved)

    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      !('id' in parsed) ||
      !('createdAt' in parsed) ||
      !('workloads' in parsed) ||
      !('baseline' in parsed) ||
      !('optimization' in parsed)
    ) {
      return null
    }

    return parsed as StoredCostReport
  } catch {
    return null
  }
}
