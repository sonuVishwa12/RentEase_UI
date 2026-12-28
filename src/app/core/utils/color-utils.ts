/** Resolves a CSS variable such as --mat-sys-primary to a real colour like rgb(0, 99, 155). */
export function cssColor(variable: string): string {
  const probe = document.createElement('span');
  probe.style.color = `var(${variable})`;
  probe.style.display = 'none';
  document.body.appendChild(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value;
}

/** Walks a chart config and replaces every 'var(--something)' string with its real colour. */
export function resolveCssVars<T>(value: T): T {
  if (typeof value === 'string' && /^var\(--[\w-]+\)$/.test(value)) {
    return cssColor(value.slice(4, -1)) as T;
  }
  if (Array.isArray(value)) {
    return value.map(resolveCssVars) as T;
  }
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, resolveCssVars(v)])) as T;
  }
  return value;
}
