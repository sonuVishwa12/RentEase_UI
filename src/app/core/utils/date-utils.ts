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
