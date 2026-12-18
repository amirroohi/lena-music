import { BadRequestException, Body, ConflictException, Controller, ForbiddenException, Get, Inject, Param, Patch, Post, Req } from '@nestjs/common';
import { DatabaseService } from '../database.service';
import { Role } from '../generated/prisma/enums';
import { AuthService, publicUser } from './auth.service';
import { BrowserRequest, requireOrigin, sessionToken } from './auth.controller';
import { hashPassword } from './password';

const manageableRoles: readonly Role[] = ['RECEPTIONIST', 'TEACHER', 'STUDENT'];

@Controller('admin/users')
export class UsersController {
  constructor(@Inject(DatabaseService) private readonly db: DatabaseService, @Inject(AuthService) private readonly auth: AuthService) {}

  private async authorize(request: BrowserRequest) {
    const user = await this.auth.authenticate(sessionToken(request));
    if (!user.permissions.includes('users:manage')) throw new ForbiddenException();
  }

  @Get()
  async list(@Req() request: BrowserRequest) {
    await this.authorize(request);
    const users = await this.db.user.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true, email: true, active: true, role: true } });
    return users.map(publicUser);
  }

  @Post()
  async create(@Req() request: BrowserRequest, @Body() body: unknown) {
    requireOrigin(request);
    await this.authorize(request);
    const input = body as { name?: unknown; email?: unknown; password?: unknown; role?: unknown } | null;
    if (typeof input?.name !== 'string' || !input.name.trim() || input.name.length > 100 || typeof input.email !== 'string' || input.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim()) || typeof input.password !== 'string' || input.password.length < 12 || input.password.length > 256 || !manageableRoles.includes(input.role as Role)) {
      throw new BadRequestException('Invalid user input');
    }
    try {
      const user = await this.db.user.create({ data: { name: input.name.trim(), email: input.email.trim().toLowerCase(), role: input.role as Role, passwordHash: await hashPassword(input.password) } });
      return publicUser(user);
    } catch (error) {
      if ((error as { code?: string }).code === 'P2002') throw new ConflictException('Email already exists');
      throw error;
    }
  }

  @Patch(':id')
  async update(@Req() request: BrowserRequest, @Param('id') id: string, @Body() body: unknown) {
    requireOrigin(request);
    await this.authorize(request);
    const input = body as { role?: unknown; active?: unknown } | null;
    if (!input || (input.role === undefined && input.active === undefined) || (input.role !== undefined && !manageableRoles.includes(input.role as Role)) || (input.active !== undefined && typeof input.active !== 'boolean') || !/^[0-9a-f-]{36}$/i.test(id)) throw new BadRequestException('Invalid user update');
    const updated = await this.db.$transaction(async tx => {
      const result = await tx.user.updateMany({ where: { id, role: { not: 'OWNER' } }, data: { role: input.role as Role | undefined, active: input.active as boolean | undefined } });
      if (!result.count) throw new ForbiddenException('Owner or unavailable account');
      await tx.session.deleteMany({ where: { userId: id } });
      return tx.user.findUniqueOrThrow({ where: { id } });
    });
    return publicUser(updated);
  }
}
