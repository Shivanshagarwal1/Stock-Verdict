import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class MarketDataService {
  constructor(private prisma: PrismaService) {}

  async getOverview() {
    const [totalStocks, sectors] = await Promise.all([
      this.prisma.stock.count({ where: { isActive: true } }),
      this.prisma.sector.findMany({ include: { _count: { select: { stocks: true } } } }),
    ]);
    return { totalStocks, totalSectors: sectors.length, sectors };
  }

  async getTopGainers(limit = 10) {
    return this.prisma.stockTechnical.findMany({
      where: { timeframe: 'daily' },
      orderBy: { closePrice: 'desc' },
      include: { stock: { include: { listings: true, sector: true } } },
      take: limit,
    });
  }

  async getTopLosers(limit = 10) {
    return this.prisma.stockTechnical.findMany({
      where: { timeframe: 'daily' },
      orderBy: { closePrice: 'asc' },
      include: { stock: { include: { listings: true, sector: true } } },
      take: limit,
    });
  }

  async getSectorPerformance() {
    return this.prisma.sector.findMany({
      include: { stocks: { include: { technicals: { orderBy: { date: 'desc' }, take: 1 } }, take: 5 } },
      orderBy: { displayOrder: 'asc' },
    });
  }
}
