import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export type Role = 'OWNER' | 'RECEPTIONIST' | 'TEACHER' | 'STUDENT';
export interface Account { id: string; email: string; name: string; role: Role; active: boolean; permissions: string[]; }
export const roleLabels: Record<Role, string> = { OWNER: 'مالک', RECEPTIONIST: 'پذیرش', TEACHER: 'استاد', STUDENT: 'هنرجو' };

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  readonly account = signal<Account | null>(null);

  async refresh() {
    try { this.account.set(await firstValueFrom(this.http.get<Account>('/api/v1/auth/me'))); }
    catch { this.account.set(null); }
    return this.account();
  }

  async login(email: string, password: string) {
    const account = await firstValueFrom(this.http.post<Account>('/api/v1/auth/login', { email, password }));
    this.account.set(account);
    return account;
  }

  async logout() {
    await firstValueFrom(this.http.post('/api/v1/auth/logout', {}));
    this.account.set(null);
  }

  async changePassword(currentPassword: string, newPassword: string) {
    await firstValueFrom(this.http.post('/api/v1/auth/password', { currentPassword, newPassword }));
    this.account.set(null);
  }
}
