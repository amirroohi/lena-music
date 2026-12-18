import { HttpClient } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Account, roleLabels } from './auth.service';

@Component({
  selector: 'lena-users',
  template: `
    <h1>کاربران و نقش‌ها</h1>
    <section class="panel">
      <h2>افزودن کاربر</h2>
      <form (submit)="create($event, name.value, email.value, password.value, role.value)">
        <div class="form-grid">
          <label>نام<input #name required maxlength="100"></label>
          <label>ایمیل<input #email type="email" required maxlength="254" dir="ltr"></label>
          <label>رمز اولیه<input #password required type="password" minlength="12" maxlength="256" autocomplete="new-password" dir="ltr"></label>
          <label>نقش<select #role><option value="RECEPTIONIST">پذیرش</option><option value="TEACHER">استاد</option><option value="STUDENT">هنرجو</option></select></label>
        </div>
        <button [disabled]="busy()" type="submit">ایجاد کاربر</button>
      </form>
    </section>
    @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
    <section class="panel table-wrap">
      <h2>فهرست کاربران</h2>
      @if (loading()) { <p>در حال دریافت کاربران…</p> }
      @else {
        <table><thead><tr><th>نام</th><th>ایمیل</th><th>نقش</th><th>وضعیت</th><th>عملیات</th></tr></thead>
          <tbody>@for (user of users(); track user.id) {
            <tr><td>{{ user.name }}</td><td dir="ltr">{{ user.email }}</td>
              <td>@if (user.role === 'OWNER') { {{ labels[user.role] }} } @else {
                <select [value]="user.role" #selected [disabled]="busy()" (change)="update(user, {role: selected.value})"><option value="RECEPTIONIST">پذیرش</option><option value="TEACHER">استاد</option><option value="STUDENT">هنرجو</option></select>
              }</td><td>{{ user.active ? 'فعال' : 'غیرفعال' }}</td>
              <td>@if (user.role !== 'OWNER') { <button type="button" class="secondary" [disabled]="busy()" (click)="update(user, {active: !user.active})">{{ user.active ? 'غیرفعال کردن' : 'فعال کردن' }}</button> }</td></tr>
          }</tbody>
        </table>
      }
    </section>
  `,
})
export class UsersComponent implements OnInit {
  private readonly http = inject(HttpClient);
  readonly users = signal<Account[]>([]);
  readonly loading = signal(true);
  readonly busy = signal(false);
  readonly error = signal('');
  readonly labels = roleLabels;

  async ngOnInit() { await this.load(); }
  private async load() {
    try { this.users.set(await firstValueFrom(this.http.get<Account[]>('/api/v1/admin/users'))); }
    catch { this.error.set('دریافت فهرست کاربران انجام نشد.'); }
    finally { this.loading.set(false); }
  }
  async create(event: Event, name: string, email: string, password: string, role: string) {
    event.preventDefault();
    if (this.busy()) return;
    this.busy.set(true); this.error.set('');
    try {
      await firstValueFrom(this.http.post('/api/v1/admin/users', { name, email, password, role }));
      (event.target as HTMLFormElement).reset();
      await this.load();
    } catch { this.error.set('ایجاد حساب انجام نشد. اطلاعات و ایمیل تکراری را بررسی کنید.'); }
    finally { this.busy.set(false); }
  }
  async update(user: Account, input: { role?: string; active?: boolean }) {
    if (this.busy()) return;
    this.busy.set(true); this.error.set('');
    try { await firstValueFrom(this.http.patch(`/api/v1/admin/users/${user.id}`, input)); }
    catch { this.error.set('ویرایش حساب انجام نشد.'); }
    finally { await this.load(); this.busy.set(false); }
  }
}
