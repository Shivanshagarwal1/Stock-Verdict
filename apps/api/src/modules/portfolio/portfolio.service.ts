import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class PortfolioService {
  constructor(private prisma: PrismaService) {}

  async getSummary(userId: string) {
    const portfolio = await this.prisma.portfolio.findFirst({
      where: { userId },
      include: {
        holdings: { include: { stock: { include: { listings: true, sector: true } } } },
        positions: { include: { stock: { include: { listings: true } } } },
      },
    });

    if (!portfolio) return null;

    const totalInvested = portfolio.holdings.reduce((sum, h) => sum + Number(h.investedValue), 0);
    const totalCurrent = portfolio.holdings.reduce((sum, h) => sum + Number(h.currentValue || h.investedValue), 0);
    const totalPnl = totalCurrent - totalInvested;
    const pnlPct = totalInvested > 0 ? (totalPnl / totalInvested) * 100 : 0;

    // Sector allocation
    const sectorMap = new Map<string, number>();
    for (const h of portfolio.holdings) {
      const sectorName = h.stock?.sector?.name || 'Other';
      sectorMap.set(sectorName, (sectorMap.get(sectorName) || 0) + Number(h.currentValue || h.investedValue));
    }
    const sectorAllocation = Array.from(sectorMap.entries()).map(([name, value]) => ({
      name, value, pct: totalCurrent > 0 ? (value / totalCurrent) * 100 : 0,
    }));

    return {
      portfolio,
      summary: {
        initialCapital: Number(portfolio.initialCapital),
        currentValue: totalCurrent,
        totalInvested,
        totalPnl,
        pnlPct: +pnlPct.toFixed(2),
        holdingsCount: portfolio.holdings.length,
        positionsCount: portfolio.positions.length,
      },
      sectorAllocation,
    };
  }

  async getHoldings(userId: string) {
    const portfolio = await this.prisma.portfolio.findFirst({ where: { userId } });
    if (!portfolio) return [];

    return this.prisma.holding.findMany({
      where: { portfolioId: portfolio.id },
      include: { stock: { include: { listings: { include: { exchange: true } }, sector: true } } },
      orderBy: { currentValue: 'desc' },
    });
  }

  async getPositions(userId: string) {
    const portfolio = await this.prisma.portfolio.findFirst({ where: { userId } });
    if (!portfolio) return [];

    return this.prisma.position.findMany({
      where: { portfolioId: portfolio.id },
      include: { stock: { include: { listings: true } } },
    });
  }
}
