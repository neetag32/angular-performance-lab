import { Component, computed, inject, DestroyRef, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CurrencyPipe } from '@angular/common';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { CLAIMS, Claim, filterClaims } from './claims';

@Component({
  selector: 'app-fast-list',
  imports: [CurrencyPipe, ScrollingModule],
  template: `
    <input aria-label="Search claims" placeholder="Search name or status" (input)="onSearch($event)" />
    <p class="count">{{ rows().length }} claims</p>
    <cdk-virtual-scroll-viewport itemSize="32" class="list">
      <div class="row" *cdkVirtualFor="let claim of rows(); trackBy: byId">
        <span>#{{ claim.id }}</span><span>{{ claim.member }}</span>
        <span>{{ claim.status }}</span><span>{{ claim.amount | currency }}</span>
      </div>
    </cdk-virtual-scroll-viewport>
  `,
})
export default class FastList {
  private readonly input = new Subject<string>();
  private readonly term = signal('');

  // Recalculated only when the search term changes.
  readonly rows = computed(() => filterClaims(CLAIMS, this.term()));

  constructor() {
    this.input
      .pipe(debounceTime(200), distinctUntilChanged(), takeUntilDestroyed(inject(DestroyRef)))
      .subscribe((value) => this.term.set(value));
  }

  onSearch(event: Event) {
    this.input.next((event.target as HTMLInputElement).value);
  }

  byId(_: number, claim: Claim) {
    return claim.id;
  }
}
