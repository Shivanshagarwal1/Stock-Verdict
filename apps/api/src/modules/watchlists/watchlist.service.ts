import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class WatchlistService {
  constructor(private prisma: PrismaService) {}

  async getUserWatchlists(userId: string) {
    return this.prisma.watchlist.findMany({
      where: { userId },
      include: { _count: { select: { items: true } } },
      orderBy: { createdAt: 'asc' },
    });
  }

  async getWatchlist(userId: string, id: string) {
    const wl = await this.prisma.watchlist.findFirst({
      where: { id, userId },
      include: { items: { include: { stock: { include: { listings: true, sector: true, technicals: { orderBy: { date: 'desc' }, take: 1 } } } }, orderBy: { addedAt: 'desc' } } },
    });
    if (!wl) throw new NotFoundException('Watchlist not found');
    return wl;
  }

  async create(userId: string, data: { name: string; description?: string }) {
    return this.prisma.watchlist.create({ data: { userId, name: data.name, description: data.description } });
  }

  async addItem(userId: string, watchlistId: string, stockId: string) {
    const wl = await this.prisma.watchlist.findFirst({ where: { id: watchlistId, userId } });
    if (!wl) throw new ForbiddenException('Not your watchlist');
    return this.prisma.watchlistItem.create({ data: { watchlistId, stockId }, include: { stock: { include: { listings: true } } } });
  }

  async removeItem(userId: string, watchlistId: string, itemId: string) {
    const wl = await this.prisma.watchlist.findFirst({ where: { id: watchlistId, userId } });
    if (!wl) throw new ForbiddenException('Not your watchlist');
    await this.prisma.watchlistItem.delete({ where: { id: itemId } });
    return { message: 'Item removed' };
  }
}
