import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class StockMasterService {
  constructor(private prisma: PrismaService) {}

  async search(query: string) {
    return this.prisma.stock.findMany({
      where: {
        OR: [
          { companyName: { contains: query, mode: 'insensitive' } },
          { listings: { some: { symbol: { contains: query, mode: 'insensitive' } } } },
          { isin: { contains: query, mode: 'insensitive' } },
        ],
        isActive: true,
      },
      include: { listings: { include: { exchange: true } }, sector: true, industry: true },
      take: 20,
    });
  }

  async getStocks(page = 1, limit = 20, sector?: string, cap?: string, fno?: boolean) {
    const skip = (page - 1) * limit;
    const where: any = { isActive: true };
    if (sector) where.sector = { slug: sector };
    if (cap) where.marketCapCategory = cap;
    if (fno !== undefined) where.isFnO = fno;

    const [total, stocks] = await Promise.all([
      this.prisma.stock.count({ where }),
      this.prisma.stock.findMany({
        where, include: { listings: true, sector: true, industry: true, fundamentals: { orderBy: { periodEnd: 'desc' }, take: 1 }, technicals: { orderBy: { date: 'desc' }, take: 1 } },
        skip, take: limit, orderBy: { companyName: 'asc' },
      }),
    ]);

    return { data: stocks, pagination: { page, limit, total, totalPages: Math.ceil(total / limit), hasNext: page * limit < total, hasPrev: page > 1 } };
  }

  async getStockDetail(symbol: string) {
    return this.prisma.stock.findFirst({
      where: { listings: { some: { symbol: { equals: symbol, mode: 'insensitive' } } }, isActive: true },
      include: { listings: { include: { exchange: true } }, sector: true, industry: true, fundamentals: { orderBy: { periodEnd: 'desc' }, take: 4 }, technicals: { orderBy: { date: 'desc' }, take: 1 }, patterns: { orderBy: { detectedAt: 'desc' }, take: 5 } },
    });
  }

  async getStockFundamentals(symbol: string) {
    const stock = await this.prisma.stock.findFirst({ where: { listings: { some: { symbol: { equals: symbol, mode: 'insensitive' } } } } });
    if (!stock) return null;
    return this.prisma.stockFundamental.findMany({ where: { stockId: stock.id }, orderBy: { periodEnd: 'desc' }, take: 8 });
  }

  async getStockTechnicals(symbol: string) {
    const stock = await this.prisma.stock.findFirst({ where: { listings: { some: { symbol: { equals: symbol, mode: 'insensitive' } } } } });
    if (!stock) return null;
    return this.prisma.stockTechnical.findMany({ where: { stockId: stock.id }, orderBy: { date: 'desc' }, take: 5 });
  }

  async getStockPatterns(symbol: string) {
    const stock = await this.prisma.stock.findFirst({ where: { listings: { some: { symbol: { equals: symbol, mode: 'insensitive' } } } } });
    if (!stock) return null;
    return this.prisma.chartPattern.findMany({ where: { stockId: stock.id }, orderBy: { detectedAt: 'desc' }, take: 10 });
  }

  async getSectors() {
    return this.prisma.sector.findMany({ include: { industries: true, _count: { select: { stocks: true } } }, orderBy: { displayOrder: 'asc' } });
  }

  async getStockPeers(symbol: string) {
    const stock = await this.prisma.stock.findFirst({ where: { listings: { some: { symbol: { equals: symbol, mode: 'insensitive' } } } }, include: { industry: true } });
    if (!stock?.industryId) return [];
    return this.prisma.stock.findMany({
      where: { industryId: stock.industryId, id: { not: stock.id }, isActive: true },
      include: { listings: true, fundamentals: { orderBy: { periodEnd: 'desc' }, take: 1 } },
      take: 10,
    });
  }
}
