import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class ScreenerService {
  constructor(private prisma: PrismaService) {}

  getPresets() {
    return [
      { id: 'value', name: 'Value Picks', filters: [{ field: 'peRatio', op: 'lt', value: 20 }, { field: 'roe', op: 'gt', value: 15 }] },
      { id: 'growth', name: 'Growth Champions', filters: [{ field: 'revenueGrowthYoy', op: 'gt', value: 20 }, { field: 'profitGrowthYoy', op: 'gt', value: 15 }] },
      { id: 'momentum', name: 'Momentum Leaders', filters: [{ field: 'rsi14', op: 'between', value: [55, 75] }, { field: 'technicalScore', op: 'gt', value: 65 }] },
      { id: 'breakout', name: 'Breakout Candidates', filters: [{ field: 'trendState', op: 'in', value: ['strong_bullish', 'bullish'] }] },
      { id: 'quality', name: 'Quality Compounders', filters: [{ field: 'roe', op: 'gt', value: 20 }, { field: 'debtEquity', op: 'lt', value: 0.5 }] },
      { id: 'dividend', name: 'Dividend Stars', filters: [{ field: 'dividendYield', op: 'gt', value: 3 }] },
      { id: 'fno', name: 'F&O Opportunities', filters: [{ field: 'isFnO', op: 'eq', value: true }, { field: 'technicalScore', op: 'gt', value: 60 }] },
    ];
  }

  async runCustomScreener(filters: any[], sortBy = 'companyName', sortOrder = 'asc', page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const where: any = { isActive: true };
    const fundamentalWhere: any = {};
    const technicalWhere: any = {};

    for (const f of filters) {
      const target = ['peRatio', 'pbRatio', 'roe', 'roce', 'debtEquity', 'dividendYield', 'revenueGrowthYoy', 'profitGrowthYoy'].includes(f.field) ? fundamentalWhere : technicalWhere;
      if (f.op === 'gt') target[f.field] = { gt: f.value };
      else if (f.op === 'lt') target[f.field] = { lt: f.value };
      else if (f.op === 'eq') { if (f.field === 'isFnO') where.isFnO = f.value; else target[f.field] = f.value; }
      else if (f.op === 'between') target[f.field] = { gte: f.value[0], lte: f.value[1] };
      else if (f.op === 'in') target[f.field] = { in: f.value };
    }

    if (Object.keys(fundamentalWhere).length) where.fundamentals = { some: fundamentalWhere };
    if (Object.keys(technicalWhere).length) where.technicals = { some: technicalWhere };

    const [total, stocks] = await Promise.all([
      this.prisma.stock.count({ where }),
      this.prisma.stock.findMany({
        where, include: { listings: true, sector: true, fundamentals: { orderBy: { periodEnd: 'desc' }, take: 1 }, technicals: { orderBy: { date: 'desc' }, take: 1 } },
        skip, take: limit,
      }),
    ]);

    return { data: stocks, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }
}
