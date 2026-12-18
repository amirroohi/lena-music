import { BadRequestException, Body, Controller, ForbiddenException, Get, HttpCode, HttpException, Inject, Post, Req, Res } from '@nestjs/common';
import { AuthService, SESSION_COOKIE, SESSION_DURATION_MS } from './auth.service';

export type BrowserRequest = { headers: { cookie?: string; origin?: string }; ip?: string };
type CookieResponse = {
  cookie(name: string, value: string, options: object): void;
  clearCookie(name: string, options: object): void;
};

export function sessionToken(request: BrowserRequest): string | undefined {
  return request.headers.cookie?.split(';').map(part => part.trim()).find(part => part.startsWith(`${SESSION_COOKIE}=`))?.slice(SESSION_COOKIE.length + 1);
}

export function requireOrigin(request: BrowserRequest) {
  if (request.headers.origin !== (process.env.WEB_ORIGIN ?? 'http://localhost:4200')) {
    throw new ForbiddenException('Invalid request origin');
  }
}

function cookieOptions() {
  return { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/api/v1' };
}

@Controller('auth')
export class AuthController {
  private readonly attempts = new Map<string, { count: number; until: number }>();

  constructor(@Inject(AuthService) private readonly auth: AuthService) {}

  @Post('login')
  @HttpCode(200)
  async login(@Req() request: BrowserRequest, @Res({ passthrough: true }) response: CookieResponse, @Body() body: unknown) {
    requireOrigin(request);
    const input = body as { email?: unknown; password?: unknown } | null;
    if (typeof input?.email !== 'string' || typeof input.password !== 'string' || input.email.length > 254 || input.password.length > 256) {
      throw new BadRequestException('Invalid login input');
    }
    const now = Date.now();
    for (const [key, attempt] of this.attempts) if (attempt.until <= now) this.attempts.delete(key);
    const key = request.ip ?? 'unknown';
    const attempt = this.attempts.get(key) ?? { count: 0, until: now + 15 * 60 * 1000 };
    if (attempt.count >= 10 || (!this.attempts.has(key) && this.attempts.size >= 10000)) {
      throw new HttpException('Too many login attempts', 429);
    }
    attempt.count++;
    this.attempts.set(key, attempt);
    const result = await this.auth.login(input.email.trim().toLowerCase(), input.password);
    await this.auth.logout(sessionToken(request));
    this.attempts.delete(key);
    response.cookie(SESSION_COOKIE, result.token, { ...cookieOptions(), maxAge: SESSION_DURATION_MS });
    return result.user;
  }

  @Get('me')
  me(@Req() request: BrowserRequest) {
    return this.auth.authenticate(sessionToken(request));
  }

  @Post('logout')
  @HttpCode(204)
  async logout(@Req() request: BrowserRequest, @Res({ passthrough: true }) response: CookieResponse) {
    requireOrigin(request);
    await this.auth.logout(sessionToken(request));
    response.clearCookie(SESSION_COOKIE, cookieOptions());
  }

  @Post('password')
  @HttpCode(204)
  async changePassword(@Req() request: BrowserRequest, @Res({ passthrough: true }) response: CookieResponse, @Body() body: unknown) {
    requireOrigin(request);
    const input = body as { currentPassword?: unknown; newPassword?: unknown } | null;
    if (typeof input?.currentPassword !== 'string' || input.currentPassword.length > 256 || typeof input.newPassword !== 'string' || input.newPassword.length < 12 || input.newPassword.length > 256) throw new BadRequestException('Invalid password input');
    await this.auth.changePassword(sessionToken(request), input.currentPassword, input.newPassword);
    response.clearCookie(SESSION_COOKIE, cookieOptions());
  }
}
