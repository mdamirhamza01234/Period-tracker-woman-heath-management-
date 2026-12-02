import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isNewer, parseUpdate } from '../src/utils/updateLogic';

const release = {
  body: 'notes\n\nversionCode: 12\nversionName: 1.12',
  assets: [{ name: 'Period-Tracker.apk', browser_download_url: 'https://x/Period-Tracker.apk' }],
};

test('parses version and apk url from release', () => {
  assert.deepEqual(parseUpdate(release), { versionCode: 12, versionName: '1.12', apkUrl: 'https://x/Period-Tracker.apk' });
});

test('ignores releases without code or apk', () => {
  assert.equal(parseUpdate({ body: 'hello', assets: release.assets }), null);
  assert.equal(parseUpdate({ body: release.body, assets: [] }), null);
  assert.equal(parseUpdate(null), null);
});

test('isNewer compares codes and skips unknown installed version', () => {
  assert.equal(isNewer(5, 4), true);
  assert.equal(isNewer(4, 4), false);
  assert.equal(isNewer(5, NaN), false);
  assert.equal(isNewer(5, 0), false);
});
