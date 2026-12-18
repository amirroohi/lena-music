import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'lena-root',
  imports: [RouterOutlet],
  template: `
    <header class="site-header"><a href="/">آکادمی موسیقی لنا</a></header>
    <main><router-outlet /></main>
  `,
})
export class AppComponent {}
