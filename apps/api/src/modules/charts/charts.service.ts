import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class ChartsService {
  constructor(private prisma: PrismaService) {}

  async getCandles(symbol: string, timeframe: string, from?: string, to?: string) {
    const stock = await this.prisma.stock.findFirst({ where: { listings: { some: { symbol: { equals: symbol, mode: 'insensitive' } } } } });
    if (!stock) return [];
    const where: any = { stockId: stock.id };
    if (from) where.date = { gte: new Date(from) };
    if (to) where.date = { ...where.date, lte: new Date(to) };
    return this.prisma.dailyCandle.findMany({ where, orderBy: { date: 'asc' }, take: 500 });
  }

  async getIndicator(symbol: string, indicator: string) {
    const stock = await this.prisma.stock.findFirst({ where: { listings: { some: { symbol: { equals: symbol, mode: 'insensitive' } } } } });
    if (!stock) return null;
    return this.prisma.stockTechnical.findMany({ where: { stockId: stock.id }, orderBy: { date: 'desc' }, take: 5 });
  }
}
