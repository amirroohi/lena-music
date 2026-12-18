import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService, roleLabels } from './auth.service';

@Component({
  selector: 'lena-admin',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="admin-layout">
      <aside class="admin-sidebar">
        <h2>مدیریت آکادمی</h2>
        <p>{{ auth.account()?.name }}</p>
        <nav aria-label="مدیریت">
          <a routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">داشبورد</a>
          <a routerLink="/account">حساب کاربری</a>
          @if (auth.account()?.permissions?.includes('users:manage')) {
            <a routerLink="/admin/users" routerLinkActive="active">کاربران و نقش‌ها</a>
          }
        </nav>
        <button type="button" class="secondary" (click)="logout()">خروج</button>
        @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
      </aside>
      <section class="admin-content"><router-outlet /></section>
    </div>
  `,
})
export class AdminComponent {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly error = signal('');
  async logout() {
    try { await this.auth.logout(); await this.router.navigate(['/login']); }
    catch { this.error.set('خروج انجام نشد. دوباره تلاش کنید.'); }
  }
}

@Component({
  selector: 'lena-dashboard',
  template: `<h1>داشبورد</h1><p>خوش آمدید، {{ auth.account()?.name }}</p>@if (auth.account(); as account) { <p>نقش حساب: {{ labels[account.role] }}</p> }`,
})
export class DashboardComponent {
  readonly auth = inject(AuthService);
  readonly labels = roleLabels;
}
