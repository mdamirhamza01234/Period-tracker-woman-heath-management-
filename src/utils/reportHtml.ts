import type { CycleStats } from '../types';
import type { CycleSummary } from './cycle';
import { parseISO } from './dates';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatReportDate(iso: string): string {
  const d = parseISO(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const CRAMP_LABEL = (n: number | null) => {
  if (n === null) return '—';
  if (n < 1.5) return `Mild (${n})`;
  if (n < 2.5) return `Moderate (${n})`;
  return `Severe (${n})`;
};

const cap = (s: string | null) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '—');

export interface ReportInput {
  /** Oldest first. */
  cycles: CycleSummary[];
  stats: CycleStats;
  generatedOn: string;
}

/** Clean, A4-friendly summary for a gynaecologist. Always in English. */
export function buildReportHtml({ cycles, stats, generatedOn }: ReportInput): string {
  const rows = cycles
    .map((c) => {
      const { record, flowDays } = c;
      const flow = `${flowDays.light} light · ${flowDays.medium} medium · ${flowDays.heavy} heavy`;
      return `<tr>
        <td>${formatReportDate(record.start)}</td>
        <td>${record.periodLength} d</td>
        <td>${record.cycleLength !== null ? `${record.cycleLength} d` : 'ongoing'}</td>
        <td>${flow}</td>
        <td>${CRAMP_LABEL(c.avgCramps)}</td>
        <td>${cap(c.topMood)}</td>
        <td>${c.avgWater !== null ? `${c.avgWater} glasses` : '—'}</td>
        <td>${c.vratDays > 0 ? `${c.vratDays} d` : '—'}</td>
      </tr>`;
    })
    .join('');

  const notes = cycles
    .flatMap((c) => c.notes)
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .slice(-12)
    .map((n) => `<li><b>${formatReportDate(n.date)}:</b> ${escapeHtml(n.text)}</li>`)
    .join('');

  const regularity =
    stats.regularity === 'regular'
      ? 'Regular (cycle lengths within 7 days of each other)'
      : stats.regularity === 'irregular'
        ? 'Irregular (cycle lengths vary by more than 7 days)'
        : 'Not enough completed cycles to judge';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>
  @page { margin: 18mm 14mm; }
  * { box-sizing: border-box; }
  body { font-family: -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #292524; font-size: 12px; line-height: 1.45; }
  h1 { font-size: 22px; margin: 0 0 2px; color: #be123c; }
  h2 { font-size: 14px; margin: 22px 0 8px; color: #9f1239; border-bottom: 2px solid #fecdd3; padding-bottom: 4px; }
  .sub { color: #78716c; margin-bottom: 14px; }
  .grid { display: flex; flex-wrap: wrap; gap: 8px; }
  .stat { flex: 1 1 22%; min-width: 120px; background: #fff1f2; border: 1px solid #fecdd3; border-radius: 10px; padding: 10px 12px; }
  .stat b { display: block; font-size: 18px; color: #be123c; }
  .stat span { font-size: 10px; text-transform: uppercase; letter-spacing: .04em; color: #78716c; }
  table { width: 100%; border-collapse: collapse; margin-top: 4px; }
  th, td { border: 1px solid #fecdd3; padding: 6px 7px; text-align: left; vertical-align: top; }
  th { background: #ffe4e6; font-size: 10px; text-transform: uppercase; letter-spacing: .03em; color: #9f1239; }
  tr:nth-child(even) td { background: #fffafa; }
  ul { margin: 6px 0 0; padding-left: 18px; }
  li { margin-bottom: 3px; }
  .meta td { border: none; padding: 3px 0; }
  .foot { margin-top: 26px; padding-top: 8px; border-top: 1px solid #e7e5e4; font-size: 10px; color: #78716c; }
  .line { display: inline-block; min-width: 180px; border-bottom: 1px solid #a8a29e; }
</style>
</head>
<body>
  <h1>Menstrual Cycle Summary</h1>
  <div class="sub">Generated on ${formatReportDate(generatedOn)} from self-reported data in the Period Tracker app</div>

  <table class="meta">
    <tr><td style="width:60px"><b>Name</b></td><td><span class="line"></span></td><td style="width:40px"><b>Age</b></td><td><span class="line" style="min-width:60px"></span></td></tr>
  </table>

  <h2>Overview</h2>
  <div class="grid">
    <div class="stat"><b>${stats.cycleLength} days</b><span>Average cycle length${stats.usingDefaults ? ' (estimate)' : ''}</span></div>
    <div class="stat"><b>${stats.periodLength} days</b><span>Average period length</span></div>
    <div class="stat"><b>${stats.shortest !== null && stats.longest !== null ? `${stats.shortest}–${stats.longest} days` : '—'}</b><span>Cycle length range</span></div>
    <div class="stat"><b>${cycles.length}</b><span>Cycles in this report</span></div>
  </div>
  <p><b>Regularity:</b> ${regularity}</p>

  <h2>Cycle details</h2>
  <table>
    <thead>
      <tr><th>Period start</th><th>Period length</th><th>Cycle length</th><th>Flow days</th><th>Cramps (avg)</th><th>Most common mood</th><th>Water (avg/day)</th><th>Fasting days</th></tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>

  ${notes ? `<h2>Notes recorded</h2><ul>${notes}</ul>` : ''}

  <div class="foot">
    This summary is generated from information entered by the user. It is not a diagnosis and does not replace medical advice.
    Cramps scale: 1 = mild, 2 = moderate, 3 = severe. Flow is self-rated as light, medium or heavy.
  </div>
</body>
</html>`;
}
