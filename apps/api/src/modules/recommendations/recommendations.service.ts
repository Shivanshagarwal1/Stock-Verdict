import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class RecommendationsService {
  constructor(private prisma: PrismaService) {}

  async getFeed(page = 1, limit = 20, strategyType?: string) {
    const skip = (page - 1) * limit;
    const where: any = { publishStatus: 'published', expiresAt: { gt: new Date() } };
    if (strategyType) where.strategyType = strategyType;

    const [total, recs] = await Promise.all([
      this.prisma.recommendation.count({ where }),
      this.prisma.recommendation.findMany({
        where,
        include: { stock: { include: { listings: true, sector: true } }, explanation: true },
        orderBy: { publishedAt: 'desc' },
        skip, take: limit,
      }),
    ]);

    return { data: recs, pagination: { page, limit, total, totalPages: Math.ceil(total / limit), hasNext: page * limit < total, hasPrev: page > 1 } };
  }

  async getById(id: string) {
    return this.prisma.recommendation.findUnique({
      where: { id },
      include: { stock: { include: { listings: true, sector: true, fundamentals: { orderBy: { periodEnd: 'desc' }, take: 1 }, technicals: { orderBy: { date: 'desc' }, take: 1 } } }, explanation: true, run: true },
    });
  }

  async getEventDriven() {
    return this.prisma.recommendation.findMany({
      where: { isEventDriven: true, publishStatus: 'published', expiresAt: { gt: new Date() } },
      include: { stock: { include: { listings: true } }, explanation: true },
      orderBy: { publishedAt: 'desc' },
      take: 20,
    });
  }
}
