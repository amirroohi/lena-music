import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import { DatabaseService } from '../database.service';
import { Role } from '../generated/prisma/enums';
import { hashPassword, verifyPassword } from './password';
import { permissionsFor } from './permissions';

export const SESSION_COOKIE = 'lena_session';
export const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;

export function tokenHash(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function publicUser(user: { id: string; email: string; name: string; role: Role; active: boolean }) {
  return { id: user.id, email: user.email, name: user.name, role: user.role, active: user.active, permissions: permissionsFor(user.role) };
}

@Injectable()
export class AuthService {
  constructor(@Inject(DatabaseService) private readonly db: DatabaseService) {}

  async login(email: string, password: string) {
    const user = await this.db.user.findUnique({ where: { email } });
    const valid = await verifyPassword(password, user?.passwordHash ?? `${'0'.repeat(32)}:${'0'.repeat(128)}`);
    if (!user?.active || !valid) throw new UnauthorizedException('Invalid credentials');
    const token = randomBytes(32).toString('hex');
    await this.db.session.create({ data: { tokenHash: tokenHash(token), userId: user.id, expiresAt: new Date(Date.now() + SESSION_DURATION_MS) } });
    return { token, user: publicUser(user) };
  }

  async authenticate(token: string | undefined) {
    if (!token || !/^[a-f0-9]{64}$/.test(token)) throw new UnauthorizedException();
    const session = await this.db.session.findUnique({ where: { tokenHash: tokenHash(token) }, include: { user: true } });
    if (!session || session.expiresAt <= new Date() || !session.user.active) throw new UnauthorizedException();
    return publicUser(session.user);
  }

  async logout(token: string | undefined) {
    if (token) await this.db.session.deleteMany({ where: { tokenHash: tokenHash(token) } });
  }

  async changePassword(token: string | undefined, currentPassword: string, newPassword: string) {
    const account = await this.authenticate(token);
    const user = await this.db.user.findUniqueOrThrow({ where: { id: account.id } });
    if (!await verifyPassword(currentPassword, user.passwordHash)) throw new UnauthorizedException('Invalid credentials');
    const passwordHash = await hashPassword(newPassword);
    await this.db.$transaction(async tx => {
      const result = await tx.user.updateMany({ where: { id: user.id, passwordHash: user.passwordHash, active: true }, data: { passwordHash } });
      if (!result.count) throw new UnauthorizedException();
      await tx.session.deleteMany({ where: { userId: user.id } });
    });
  }
}
