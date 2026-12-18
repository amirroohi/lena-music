import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService, roleLabels } from './auth.service';

@Component({
  selector: 'lena-account',
  imports: [RouterLink],
  template: `
    <section class="panel login-panel">
      <h1>حساب کاربری</h1>
      @if (auth.account(); as account) {
        <p>{{ account.name }} — {{ labels[account.role] }}</p>
        @if (account.permissions.includes('admin:access')) { <a routerLink="/admin">مدیریت آکادمی</a> }
        <h2>تغییر رمز عبور</h2>
        <form (submit)="change($event, current.value, next.value)">
          <label>رمز فعلی<input #current type="password" required maxlength="256" autocomplete="current-password" dir="ltr"></label>
          <label>رمز جدید<input #next type="password" required minlength="12" maxlength="256" autocomplete="new-password" dir="ltr"></label>
          <button type="submit" [disabled]="busy()">تغییر رمز و ورود مجدد</button>
        </form>
        <button type="button" class="secondary" [disabled]="busy()" (click)="logout()">خروج</button>
      } @else { <p>در حال بررسی حساب…</p> }
      @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
    </section>
  `,
})
export class AccountComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly labels = roleLabels;
  readonly busy = signal(false);
  readonly error = signal('');
  async ngOnInit() { if (!await this.auth.refresh()) await this.router.navigate(['/login']); }
  async change(event: Event, current: string, next: string) {
    event.preventDefault();
    if (this.busy()) return;
    this.busy.set(true); this.error.set('');
    try { await this.auth.changePassword(current, next); await this.router.navigate(['/login']); }
    catch { this.error.set('تغییر رمز انجام نشد.'); }
    finally { this.busy.set(false); }
  }
  async logout() {
    try { await this.auth.logout(); await this.router.navigate(['/login']); }
    catch { this.error.set('خروج انجام نشد.'); }
  }
}
