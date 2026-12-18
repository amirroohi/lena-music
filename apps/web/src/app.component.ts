import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'lena-root',
  imports: [RouterLink, RouterOutlet],
  template: `
    <header class="site-header"><a routerLink="/">آکادمی موسیقی لنا</a><a routerLink="/login">ورود</a></header>
    <main><router-outlet /></main>
  `,
})
export class AppComponent {}
