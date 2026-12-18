import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

@Component({
  selector: 'lena-login',
  template: `
    <section class="panel login-panel">
      <h1>ورود به حساب کاربری</h1>
      <form (submit)="submit($event, email.value, password.value)">
        <label>ایمیل<input #email type="email" autocomplete="username" required dir="ltr"></label>
        <label>رمز عبور<input #password type="password" autocomplete="current-password" required dir="ltr"></label>
        @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
        <button type="submit" [disabled]="busy()">{{ busy() ? 'در حال ورود…' : 'ورود' }}</button>
      </form>
    </section>
  `,
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly busy = signal(false);
  readonly error = signal('');

  async submit(event: Event, email: string, password: string) {
    event.preventDefault();
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    try {
      const account = await this.auth.login(email, password);
      if (account.permissions.includes('admin:access')) await this.router.navigate(['/admin']);
      else await this.router.navigate(['/account']);
    } catch { this.error.set('ورود انجام نشد. اطلاعات حساب و اتصال را بررسی کنید.'); }
    finally { this.busy.set(false); }
  }
}
