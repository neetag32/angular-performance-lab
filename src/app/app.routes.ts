import { Routes } from '@angular/router';

// Each page is lazy loaded, so its code downloads only when visited.
export const routes: Routes = [
  { path: 'optimized', loadComponent: () => import('./fast-list') },
  { path: 'unoptimized', loadComponent: () => import('./slow-list') },
  { path: '**', redirectTo: 'optimized' },
];
