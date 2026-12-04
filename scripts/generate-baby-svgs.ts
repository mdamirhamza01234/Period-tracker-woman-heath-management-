/**
 * Writes the 40 standalone illustrations to assets/pregnancy/week-01.svg … week-40.svg.
 * Run:  npx tsx scripts/generate-baby-svgs.ts
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { babySvg } from '../src/screens/pregnancy/babySvg';

const dir = join(__dirname, '..', 'assets', 'pregnancy');
mkdirSync(dir, { recursive: true });
for (let week = 1; week <= 40; week++) {
  writeFileSync(join(dir, `week-${String(week).padStart(2, '0')}.svg`), babySvg(week, 512) + '\n', 'utf8');
}
console.log(`Wrote 40 SVGs to ${dir}`);
