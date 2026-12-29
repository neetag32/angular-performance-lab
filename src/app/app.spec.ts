import { TestBed } from '@angular/core/testing';
import { CLAIMS, filterClaims } from './claims';
import FastList from './fast-list';

describe('filterClaims', () => {
  it('returns everything for a blank search', () => {
    expect(filterClaims(CLAIMS, '  ')).toHaveLength(10_000);
  });

  it('matches status without regard to case', () => {
    const rows = filterClaims(CLAIMS, 'DENIED');
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((c) => c.status === 'Denied')).toBe(true);
  });
});

describe('FastList', () => {
  it('waits for typing to pause before filtering', () => {
    vi.useFakeTimers();
    const list = TestBed.createComponent(FastList).componentInstance;
    list.onSearch({ target: { value: 'denied' } } as unknown as Event);
    expect(list.rows()).toHaveLength(10_000);
    vi.advanceTimersByTime(200);
    expect(list.rows().length).toBeLessThan(10_000);
    vi.useRealTimers();
  });
});
