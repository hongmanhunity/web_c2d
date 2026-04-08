import { Controller, Post, Body, UnauthorizedException, Inject, Get, Put, Param, Query, Headers, ForbiddenException } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(@Inject(AuthService) private readonly authService: AuthService) {}

  private requireInternalAccess(headers: Record<string, string | string[] | undefined>) {
    const expectedToken = process.env.INTERNAL_SERVICE_TOKEN ?? 'internal-dev-token';
    const actualToken = headers['x-internal-token'];
    const normalizedToken = Array.isArray(actualToken) ? actualToken[0] : actualToken;
    if (normalizedToken !== expectedToken) {
      throw new ForbiddenException('Invalid internal service token');
    }
  }

  @Post('login')
  async login(@Body() body: any) {
    const { email, password } = body;
    const user = await this.authService.validateUser(email, password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return this.authService.login(user);
  }

  @Post('register')
  async register(@Body() body: any) {
    return this.authService.register(body);
  }

  @Get('internal/admin/stats')
  getAdminStats(@Headers() headers: Record<string, string | string[] | undefined>) {
    this.requireInternalAccess(headers);
    return this.authService.getAdminStats();
  }

  @Get('internal/admin/users')
  listUsersForAdmin(@Headers() headers: Record<string, string | string[] | undefined>) {
    this.requireInternalAccess(headers);
    return this.authService.listUsersForAdmin();
  }

  @Get('internal/admin/users-by-ids')
  getUsersByIds(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Query('ids') ids: string,
  ) {
    this.requireInternalAccess(headers);
    const arr = (ids || '')
      .split(',')
      .map((s) => parseInt(s.trim(), 10))
      .filter((n) => !Number.isNaN(n));
    return this.authService.getUsersByIds(arr);
  }

  @Put('internal/admin/users/:id/status')
  updateUserStatus(
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Param('id') id: string,
    @Body() body: { status?: string },
  ) {
    this.requireInternalAccess(headers);
    return this.authService.updateUserStatus(+id, body.status ?? 'active');
  }
}
