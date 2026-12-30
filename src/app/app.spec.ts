import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import FastList from './fast-list';

const claim = (id: number) => ({ id, member: 'Asha 1000', status: 'Denied', amount: 50 });

describe('FastList', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
  });
  afterEach(() => vi.useRealTimers());

  it('loads one page, then appends the next on scroll', () => {
    const list = TestBed.createComponent(FastList).componentInstance;
    const http = TestBed.inject(HttpTestingController);

    http.expectOne((r) => r.params.get('after') === '0').flush({ items: [claim(1)], total: 2, next: 1 });
    list.onScroll(0);
    http.expectOne((r) => r.params.get('after') === '1').flush({ items: [claim(2)], total: 2, next: null });

    expect(list.rows().map((c) => c.id)).toEqual([1, 2]);
    list.onScroll(0);
    http.verify();
  });

  it('searches on the server after typing pauses and cancels the older request', () => {
    const list = TestBed.createComponent(FastList).componentInstance;
    const http = TestBed.inject(HttpTestingController);
    const first = http.expectOne((r) => r.params.get('search') === '');

    list.onSearch({ target: { value: 'denied' } } as unknown as Event);
    http.expectNone((r) => r.params.get('search') === 'denied');
    vi.advanceTimersByTime(300);

    expect(first.cancelled).toBe(true);
    http.expectOne((r) => r.params.get('search') === 'denied').flush({ items: [claim(4)], total: 1, next: null });
    expect(list.total()).toBe(1);
  });
});
