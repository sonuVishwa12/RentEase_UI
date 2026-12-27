import { TestBed } from '@angular/core/testing';
import { smokeTest } from '../../../../testing/smoke-test';
import { TrendBadgeComponent } from './trend-badge.component';

smokeTest('TrendBadgeComponent', TrendBadgeComponent);

describe('TrendBadgeComponent logic', () => {
  function badge(inputs: Record<string, unknown>) {
    TestBed.configureTestingModule({ imports: [TrendBadgeComponent] });
    const fixture = TestBed.createComponent(TrendBadgeComponent);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    return fixture.componentInstance;
  }

  it('shows a rise as good', () => {
    const b = badge({ value: 12, previous: 10 });
    expect(b.text()).toBe('20.0%');
    expect(b.tone()).toBe('good');
  });

  it('shows a rise in pending money as bad', () => {
    expect(badge({ value: 12, previous: 10, goodWhen: 'down' }).tone()).toBe('bad');
  });

  it('shows no change as flat', () => {
    expect(badge({ value: 10, previous: 10 }).tone()).toBe('flat');
  });

  it('shows rates in points', () => {
    expect(badge({ value: 62.5, previous: 60, unit: 'points' }).text()).toBe('2.5 pts');
  });
});
