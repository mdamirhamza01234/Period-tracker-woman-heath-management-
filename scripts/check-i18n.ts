/**
 * Verifies that every language has exactly the same keys, array lengths and
 * {{placeholders}} as English, and that every t('key') used in the source exists.
 * Run: npm run check:i18n
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { bn } from '../src/localization/locales/bn';
import { en } from '../src/localization/locales/en';
import { hi } from '../src/localization/locales/hi';
import { mr } from '../src/localization/locales/mr';
import { ta } from '../src/localization/locales/ta';
import { te } from '../src/localization/locales/te';

type Json = string | readonly Json[] | { readonly [k: string]: Json };

function flatten(value: Json, prefix = '', out: Map<string, string> = new Map()): Map<string, string> {
  if (typeof value === 'string') {
    out.set(prefix, value);
  } else if (Array.isArray(value)) {
    out.set(`${prefix}.length`, String(value.length));
    value.forEach((v, i) => flatten(v as Json, `${prefix}[${i}]`, out));
  } else {
    for (const [k, v] of Object.entries(value as Record<string, Json>)) flatten(v, prefix ? `${prefix}.${k}` : k, out);
  }
  return out;
}

const placeholders = (s: string) => [...s.matchAll(/\{\{\s*(\w+)\s*\}\}/g)].map((m) => m[1]).sort().join(',');

const base = flatten(en as unknown as Json);
const langs = { hi, bn, mr, ta, te } as const;
let problems = 0;
const report = (msg: string) => {
  problems++;
  console.error('✗', msg);
};

for (const [code, tr] of Object.entries(langs)) {
  const flat = flatten(tr as unknown as Json);
  for (const [key, value] of base) {
    if (!flat.has(key)) {
      report(`${code}: missing "${key}"`);
      continue;
    }
    const other = flat.get(key)!;
    if (!key.endsWith('.length')) {
      if (other.trim() === '') report(`${code}: empty "${key}"`);
      if (placeholders(value) !== placeholders(other)) {
        report(`${code}: placeholders differ at "${key}" (en: ${placeholders(value)} / ${code}: ${placeholders(other)})`);
      }
    } else if (value !== other) {
      report(`${code}: "${key}" has ${other} entries, English has ${value}`);
    }
  }
  for (const key of flat.keys()) if (!base.has(key)) report(`${code}: extra key "${key}"`);
}

// Keys used in source code
function walk(dir: string, files: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name.startsWith('.')) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, files);
    else if (/\.(tsx?|jsx?)$/.test(name)) files.push(p);
  }
  return files;
}

const known = new Set<string>();
for (const key of base.keys()) {
  known.add(key.replace(/_(one|other)$/, '')); // plural base key
  known.add(key);
}
// prefixes used with returnObjects (e.g. 'calendar.weekdays', 'insights.remedies.cramps.items')
const prefixes = new Set<string>();
for (const key of base.keys()) {
  const parts = key.replace(/\[\d+\]/g, '').split('.');
  for (let i = 1; i < parts.length; i++) prefixes.add(parts.slice(0, i).join('.'));
}

const root = join(__dirname, '..');
for (const file of [...walk(join(root, 'src')), ...walk(join(root, 'app'))]) {
  const text = readFileSync(file, 'utf8');
  for (const m of text.matchAll(/\bt\(\s*'([\w.]+)'/g)) {
    const key = m[1];
    if (!known.has(key) && !prefixes.has(key)) report(`${file.replace(root + '/', '')}: unknown key "${key}"`);
  }
  // dynamic keys are written as t(`prefix.${x}`) — check the static prefix exists
  for (const m of text.matchAll(/\bt\(\s*`([\w.]+)\.\$\{/g)) {
    if (!prefixes.has(m[1])) report(`${file.replace(root + '/', '')}: unknown key prefix "${m[1]}"`);
  }
}

if (problems) {
  console.error(`\n${problems} problem(s) found.`);
  process.exit(1);
}
console.log(`i18n OK — ${base.size} entries × 6 languages, all source keys resolved.`);
