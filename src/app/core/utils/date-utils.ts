const pad = (n: number) => String(n).padStart(2, '0');

/** Today as yyyy-MM-dd. */
export function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** This month as yyyy-MM. */
export function currentMonth(): string {
  return today().slice(0, 7);
}

/** '2026-12' → 'Dec 26' */
export function monthLabel(yearMonth: string): string {
  const [year, month] = yearMonth.split('-').map(Number);
  return new Date(year, month - 1, 1).toLocaleString('en-IN', { month: 'short', year: '2-digit' });
}

/** 'December 2026' */
export function monthTitle(date: Date = new Date()): string {
  return date.toLocaleString('en-IN', { month: 'long', year: 'numeric' });
}
