import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { CLAIMS, filterClaims } from './claims';

/** Deliberately inefficient, as the "before" case. */
@Component({
  selector: 'app-slow-list',
  imports: [CurrencyPipe],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <input aria-label="Search claims" placeholder="Search name or status" (input)="onSearch($event)" />
    <p class="count">{{ rows().length }} claims</p>
    <div class="list">
      @for (claim of rows(); track $index) {
        <div class="row">
          <span>#{{ claim.id }}</span><span>{{ claim.member }}</span>
          <span>{{ claim.status }}</span><span>{{ claim.amount | currency }}</span>
        </div>
      }
    </div>
  `,
})
export default class SlowList {
  term = '';

  // Problem: a method in the template filters again on every change detection pass.
  rows() {
    return filterClaims(CLAIMS, this.term);
  }

  // Problem: every keystroke filters and re-renders thousands of rows.
  onSearch(event: Event) {
    this.term = (event.target as HTMLInputElement).value;
  }
}
