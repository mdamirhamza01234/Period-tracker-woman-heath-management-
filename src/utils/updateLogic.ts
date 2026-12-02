/** Pure helpers for the in-app updater (kept free of native imports so they can be unit-tested). */

export const REPO = 'mdamirhamza01234/Period-tracker-woman-heath-management-';
export const RELEASE_API_URL = `https://api.github.com/repos/${REPO}/releases/tags/latest`;
export const RELEASE_PAGE_URL = `https://github.com/${REPO}/releases/tag/latest`;

export interface UpdateInfo {
  versionCode: number;
  versionName: string;
  apkUrl: string;
}

interface ReleaseAsset {
  name?: string;
  browser_download_url?: string;
}
interface ReleasePayload {
  body?: string | null;
  assets?: ReleaseAsset[] | null;
}

/** Reads the "versionCode: N" line that the build workflow writes into the release notes. */
export function parseUpdate(release: ReleasePayload | null | undefined): UpdateInfo | null {
  if (!release) return null;
  const body = release.body ?? '';
  const code = Number(/versionCode:\s*(\d+)/i.exec(body)?.[1]);
  if (!Number.isFinite(code) || code <= 0) return null;
  const asset = (release.assets ?? []).find((a) => a.name?.endsWith('.apk') && a.browser_download_url);
  if (!asset?.browser_download_url) return null;
  const name = /versionName:\s*([\w.\-]+)/i.exec(body)?.[1] ?? `1.${code}`;
  return { versionCode: code, versionName: name, apkUrl: asset.browser_download_url };
}

export function isNewer(remoteCode: number, installedCode: number): boolean {
  return Number.isFinite(installedCode) && installedCode > 0 && remoteCode > installedCode;
}
