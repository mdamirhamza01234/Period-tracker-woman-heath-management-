import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import type { CycleRecord, CycleStats, DailyLog } from '../types';
import { summarizeCycle } from './cycle';
import { buildReportHtml } from './reportHtml';

export type ReportError = 'empty' | 'unavailable';

export class ReportFailure extends Error {
  constructor(public code: ReportError) {
    super(code);
  }
}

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

/** Builds a PDF of the last `count` cycles and opens the share sheet. */
export async function exportDoctorReport({ cycles, logs, stats, today, count, withLockSuspended }: ExportArgs): Promise<void> {
  if (cycles.length === 0) throw new ReportFailure('empty');
  if (!(await Sharing.isAvailableAsync())) throw new ReportFailure('unavailable');

  const recent = cycles.slice(-count).map((c) => summarizeCycle(c, logs, today));
  const html = buildReportHtml({ cycles: recent, stats, generatedOn: today });

  const { uri } = await Print.printToFileAsync({ html });
  await withLockSuspended(() =>
    Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      UTI: 'com.adobe.pdf',
      dialogTitle: 'Period Tracker – cycle summary',
    }),
  );
}
