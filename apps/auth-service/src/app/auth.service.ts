import { BadRequestException, Injectable, Inject } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    @Inject(PrismaService) private prisma: PrismaService,
    @Inject(JwtService) private jwtService: JwtService
  ) {}

  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });
    
    if (user && await bcrypt.compare(pass, user.password)) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: any) {
    const payload = { 
      sub: user.id, 
      role: user.role, // 'user' | 'admin'
    };

    return {
      access_token: await this.jwtService.signAsync(payload),
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
        shop: null
      }
    };
  }

  async register(data: any) {
    const hashedPassword = await bcrypt.hash(data.password, 10);
    const user = await this.prisma.user.create({
      data: {
        ...data,
        password: hashedPassword,
        role: 'user', // default role
        status: 'active'
      },
    });
    const { password, ...result } = user;
    return result;
  }

  async getAdminStats() {
    const activeUsers = await this.prisma.user.count({
      where: { status: 'active' },
    });

    return { activeUsers };
  }

  async listUsersForAdmin() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        full_name: true,
        phone: true,
        role: true,
        status: true,
        created_at: true,
      },
      orderBy: { id: 'desc' },
      take: 1000,
    });
  }

  async getUsersByIds(ids: number[]) {
    if (ids.length === 0) return [];
    return this.prisma.user.findMany({
      where: { id: { in: ids } },
      select: { id: true, email: true, full_name: true },
    });
  }

  async updateUserStatus(userId: number, status: string) {
    const allowed = ['active', 'blocked'];
    if (!allowed.includes(status)) {
      throw new BadRequestException('Invalid status');
    }
    return this.prisma.user.update({
      where: { id: userId },
      data: { status },
      select: { id: true, status: true, email: true },
    });
  }
}
