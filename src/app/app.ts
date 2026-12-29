import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <h1>Angular Performance Lab</h1>
    <nav>
      <a routerLink="/optimized" routerLinkActive="active">Optimized</a>
      <a routerLink="/unoptimized" routerLinkActive="active">Unoptimized</a>
    </nav>
    <router-outlet />
  `,
})
export class App {}
