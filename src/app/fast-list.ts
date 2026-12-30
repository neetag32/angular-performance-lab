import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CurrencyPipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { EMPTY, Subject, catchError, debounceTime, distinctUntilChanged, map, merge, startWith, switchMap } from 'rxjs';
import { Claim, ClaimPage } from './claims';

interface Query {
  search: string;
  after: number;
}

@Component({
  selector: 'app-fast-list',
  imports: [CurrencyPipe, ScrollingModule],
  template: `
    <input aria-label="Search claims" placeholder="Search name or status" (input)="onSearch($event)" />
    <p class="count">{{ message() || rows().length + ' of ' + total() + ' claims loaded' }}</p>
    <cdk-virtual-scroll-viewport itemSize="32" class="list" (scrolledIndexChange)="onScroll($event)">
      <div class="row" *cdkVirtualFor="let claim of rows(); trackBy: byId">
        <span>#{{ claim.id }}</span><span>{{ claim.member }}</span>
        <span>{{ claim.status }}</span><span>{{ claim.amount | currency }}</span>
      </div>
    </cdk-virtual-scroll-viewport>
  `,
})
export default class FastList {
  private readonly http = inject(HttpClient);
  private readonly typed = new Subject<string>();
  private readonly more = new Subject<Query>();
  private search = '';
  private next: number | null = null;
  private loading = false;

  readonly rows = signal<Claim[]>([]);
  readonly total = signal(0);
  readonly message = signal('Loading…');

  constructor() {
    const searches = this.typed.pipe(
      debounceTime(300),
      map((value) => value.trim()),
      startWith(''),
      distinctUntilChanged(),
      map((search) => ({ search, after: 0 })),
    );

    merge(searches, this.more)
      .pipe(
        // switchMap cancels an older request, so a late reply never overwrites a newer one.
        switchMap((query) => {
          this.search = query.search;
          this.loading = true;
          return this.http
            .get<ClaimPage>('/api/claims', { params: { ...query, pageSize: 100 } })
            .pipe(
              map((page) => ({ query, page })),
              catchError(() => {
                this.loading = false;
                this.message.set('Could not load claims. Is the API running?');
                return EMPTY;
              }),
            );
        }),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe(({ query, page }) => {
        this.rows.update((rows) => (query.after ? [...rows, ...page.items] : page.items));
        this.total.set(page.total);
        this.next = page.next;
        this.loading = false;
        this.message.set('');
      });
  }

  onSearch(event: Event) {
    this.typed.next((event.target as HTMLInputElement).value);
  }

  // Fetch the next page shortly before the user reaches the end.
  onScroll(firstVisible: number) {
    if (!this.loading && this.next !== null && firstVisible > this.rows().length - 40) {
      this.more.next({ search: this.search, after: this.next });
    }
  }

  byId(_: number, claim: Claim) {
    return claim.id;
  }
}
