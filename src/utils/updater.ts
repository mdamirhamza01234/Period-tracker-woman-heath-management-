import { Linking, Platform } from 'react-native';
import * as Application from 'expo-application';
import { File, Paths } from 'expo-file-system';
import * as IntentLauncher from 'expo-intent-launcher';
import { RELEASE_API_URL, isNewer, parseUpdate, type UpdateInfo } from './updateLogic';

export type { UpdateInfo } from './updateLogic';
export const updatesSupported = Platform.OS === 'android';

function installedVersionCode(): number {
  return Number(Application.nativeBuildVersion);
}

/** Returns the newer release, or null when up to date. Throws if GitHub can't be reached. */
export async function fetchLatestUpdate(): Promise<UpdateInfo | null> {
  if (!updatesSupported) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch(RELEASE_API_URL, { signal: controller.signal, headers: { Accept: 'application/vnd.github+json' } });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`GitHub ${res.status}`);
    const info = parseUpdate(await res.json());
    return info && isNewer(info.versionCode, installedVersionCode()) ? info : null;
  } finally {
    clearTimeout(timer);
  }
}

/** Downloads the APK and opens Android's installer; the user just taps Install. */
export async function downloadAndInstall(info: UpdateInfo): Promise<void> {
  const dest = new File(Paths.cache, 'update.apk');
  if (dest.exists) dest.delete();
  const file = await File.downloadFileAsync(info.apkUrl, dest);
  await IntentLauncher.startActivityAsync('android.intent.action.VIEW', {
    data: file.contentUri,
    flags: 1, // FLAG_GRANT_READ_URI_PERMISSION
    type: 'application/vnd.android.package-archive',
  });
}

export function openDownloadLink(info: UpdateInfo): Promise<void> {
  return Linking.openURL(info.apkUrl);
}
