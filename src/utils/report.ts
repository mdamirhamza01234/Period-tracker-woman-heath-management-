import type { CycleRecord, CycleStats, DailyLog } from '../types';
import { summarizeCycle } from './cycle';
import { printAndShareReport } from './printReport';
import { ReportFailure } from './reportError';
import { buildReportHtml } from './reportHtml';

export { ReportFailure };
export type { ReportError } from './reportError';

interface ExportArgs {
  cycles: CycleRecord[];
  logs: DailyLog[];
  stats: CycleStats;
  today: string;
  /** How many recent cycles to include (3–6). */
  count: number;
  /** Wrap the share sheet so the app lock does not trigger while it is open. */
  withLockSuspended: <T>(task: () => Promise<T>) => Promise<T>;
}

/** Builds the doctor report for the last `count` cycles and hands it to the platform (PDF share sheet / print dialog). */
export async function exportDoctorReport({ cycles, logs, stats, today, count, withLockSuspended }: ExportArgs): Promise<void> {
  if (cycles.length === 0) throw new ReportFailure('empty');
  const recent = cycles.slice(-count).map((c) => summarizeCycle(c, logs, today));
  const html = buildReportHtml({ cycles: recent, stats, generatedOn: today });
  await printAndShareReport(html, withLockSuspended);
}
