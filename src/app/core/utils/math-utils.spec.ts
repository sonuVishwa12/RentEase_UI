import { percentChange } from './math-utils';

describe('percentChange', () => {
  it('calculates an increase', () => expect(percentChange(12, 10)).toBeCloseTo(20));
  it('calculates a decrease', () => expect(percentChange(8, 10)).toBeCloseTo(-20));
  it('treats a first value as +100%', () => expect(percentChange(5, 0)).toBe(100));
  it('is 0 when nothing changed from nothing', () => expect(percentChange(0, 0)).toBe(0));
});
