import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { ReportFailure } from './reportError';

/** Phone: render the HTML to a PDF file and open the share sheet. */
export async function printAndShareReport(html: string, withLockSuspended: <T>(task: () => Promise<T>) => Promise<T>): Promise<void> {
  if (!(await Sharing.isAvailableAsync())) throw new ReportFailure('unavailable');
  const { uri } = await Print.printToFileAsync({ html });
  await withLockSuspended(() =>
    Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      UTI: 'com.adobe.pdf',
      dialogTitle: 'Period Tracker – cycle summary',
    }),
  );
}
