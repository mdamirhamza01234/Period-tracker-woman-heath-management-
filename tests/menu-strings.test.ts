import assert from 'node:assert/strict';
import { test } from 'node:test';
import { menuEn, menuHi } from '../src/localization/menuStrings';

type Json = string | readonly Json[] | { readonly [k: string]: Json };

function flatten(v: Json, prefix = '', out = new Map<string, string>()): Map<string, string> {
  if (typeof v === 'string') out.set(prefix, v);
  else if (Array.isArray(v)) {
    out.set(`${prefix}.length`, String(v.length));
    v.forEach((x, i) => flatten(x as Json, `${prefix}[${i}]`, out));
  } else for (const [k, x] of Object.entries(v as Record<string, Json>)) flatten(x, prefix ? `${prefix}.${k}` : k, out);
  return out;
}
const ph = (s: string) => [...s.matchAll(/\{\{\s*(\w+)\s*\}\}/g)].map((m) => m[1]).sort().join(',');

test('Hindi menu strings mirror English (keys, list lengths, placeholders)', () => {
  const en = flatten(menuEn as unknown as Json);
  const hi = flatten(menuHi as unknown as Json);
  assert.deepEqual([...hi.keys()].sort(), [...en.keys()].sort());
  for (const [k, v] of en) {
    if (k.endsWith('.length')) assert.equal(hi.get(k), v, k);
    else {
      assert.notEqual((hi.get(k) ?? '').trim(), '', k);
      assert.equal(ph(hi.get(k)!), ph(v), k);
    }
  }
});

test('MTP page keeps its safety content in both languages', () => {
  for (const m of [menuEn, menuHi]) {
    assert.equal(m.mtp.steps.length, 5);
    assert.ok(m.mtp.redFlags.length >= 8);
    assert.ok(m.mtp.steps.every((s) => s.points.length >= 2));
    assert.match(m.mtp.redFlagsAction, /112/);
  }
  assert.match(menuEn.mtp.warning, /NEVER/);
  assert.match(menuEn.mtp.warning, /registered gynecologist/);
  assert.match(menuHi.mtp.warning, /कभी न लें/);
  // information only: no dosing language
  const all = JSON.stringify(menuEn.mtp);
  assert.ok(!/\b\d+\s?(mg|mcg|tablet|tablets)\b/i.test(all), 'MTP texts must not contain doses');
});
