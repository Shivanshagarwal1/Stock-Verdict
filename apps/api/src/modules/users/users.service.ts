import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async getProfile(userId: string) {
    return this.prisma.userProfile.findUnique({ where: { userId } });
  }

  async updateProfile(userId: string, data: any) {
    return this.prisma.userProfile.upsert({
      where: { userId },
      update: data,
      create: { userId, ...data },
    });
  }

  async getRiskProfile(userId: string) {
    return this.prisma.riskProfile.findUnique({ where: { userId } });
  }

  async updateRiskProfile(userId: string, data: any) {
    return this.prisma.riskProfile.upsert({
      where: { userId },
      update: data,
      create: { userId, ...data },
    });
  }
}
