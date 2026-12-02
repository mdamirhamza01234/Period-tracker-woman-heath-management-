import type { UpdateInfo } from './updateLogic';

export type { UpdateInfo } from './updateLogic';
export const updatesSupported = false;

export async function fetchLatestUpdate(): Promise<UpdateInfo | null> {
  return null;
}
export async function downloadAndInstall(_info: UpdateInfo): Promise<void> {}
export async function openDownloadLink(_info: UpdateInfo): Promise<void> {}
