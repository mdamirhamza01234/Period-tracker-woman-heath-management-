import { ReportFailure } from './reportError';

/** Web: open the report in a new tab and show the print dialog ("Save as PDF"). */
export async function printAndShareReport(html: string, withLockSuspended: <T>(task: () => Promise<T>) => Promise<T>): Promise<void> {
  await withLockSuspended(async () => {
    const win = window.open('', '_blank');
    if (!win) throw new ReportFailure('unavailable'); // pop-up blocked
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 400);
  });
}
