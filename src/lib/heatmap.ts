// GitHub's contribution chart, laid out at build time from the github.json calendar.
// Weeks are columns (Sunday first), days are rows, and the colour levels are GitHub's own.

const CELL = 10, STEP = 13, LEFT = 30, TOP = 20;
const DAY = 86400000;

export function heatmap({ start, counts, levels }: { start: string; counts: number[]; levels: string }) {
  const t0 = Date.parse(`${start}T00:00:00Z`);
  const offset = new Date(t0).getUTCDay(); // the calendar begins on a Sunday, but stay correct if not
  const at = (i: number, o: Intl.DateTimeFormatOptions) => new Date(t0 + i * DAY).toLocaleDateString('en', { ...o, timeZone: 'UTC' });
  const cells = counts.map((n, i) => ({
    x: LEFT + Math.floor((i + offset) / 7) * STEP,
    y: TOP + ((i + offset) % 7) * STEP,
    l: levels[i],
    text: `${n || 'No'} contribution${n === 1 ? '' : 's'} on ${at(i, { month: 'long', day: 'numeric', year: 'numeric' })}`,
  }));
  // a month is named over the column its first day falls in; one cut short by the next (the first) goes unnamed
  const months = cells
    .map(({ x }, i) => ({ x, name: at(i, { month: 'short' }) }))
    .filter((m, i, all) => m.name !== all[i - 1]?.name)
    .filter((m, i, all) => (all[i + 1]?.x ?? Infinity) - m.x >= 3 * STEP);
  return {
    cells, months, cell: CELL,
    days: ['Mon', 'Wed', 'Fri'].map((name, i) => ({ name, y: TOP + (2 * i + 1) * STEP + CELL - 1.5 })),
    width: LEFT + Math.ceil((counts.length + offset) / 7) * STEP - (STEP - CELL),
    height: TOP + 7 * STEP - (STEP - CELL),
  };
}
