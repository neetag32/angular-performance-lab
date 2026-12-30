import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Claim } from './claims';

/** Deliberately inefficient, as the "before" case. */
@Component({
  selector: 'app-slow-list',
  imports: [CurrencyPipe],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <input aria-label="Search claims" placeholder="Search name or status" (input)="onSearch($event)" />
    <p class="count">{{ message() || rows().length + ' claims' }}</p>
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
  readonly message = signal('Loading…');
  private claims: Claim[] = [];
  private term = '';

  constructor() {
    // Problem: downloads the whole data set before showing anything.
    inject(HttpClient).get<Claim[]>('/api/claims/all').subscribe({
      next: (claims) => {
        this.claims = claims;
        this.message.set('');
      },
      error: () => this.message.set('Could not load claims. Is the API running?'),
    });
  }

  // Problem: a method in the template filters again on every change detection pass.
  rows() {
    const needle = this.term.trim().toLowerCase();
    return this.claims.filter((c) => `${c.member} ${c.status}`.toLowerCase().includes(needle));
  }

  // Problem: every keystroke filters and re-renders thousands of rows.
  onSearch(event: Event) {
    this.term = (event.target as HTMLInputElement).value;
  }
}
