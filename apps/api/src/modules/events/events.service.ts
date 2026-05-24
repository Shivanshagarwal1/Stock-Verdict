import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class EventsService {
  constructor(private prisma: PrismaService) {}

  async getEvents(page = 1, limit = 20, type?: string, lifecycle?: string) {
    const skip = (page - 1) * limit;
    const where: any = {};
    if (type) where.eventType = type;
    if (lifecycle) where.lifecycle = lifecycle;

    const [total, events] = await Promise.all([
      this.prisma.marketEvent.count({ where }),
      this.prisma.marketEvent.findMany({
        where,
        include: { stockImpacts: { include: { stock: { include: { listings: true } } }, take: 10 } },
        orderBy: { scheduledAt: 'desc' },
        skip,
        take: limit,
      }),
    ]);

    return {
      data: events,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit), hasNext: page * limit < total, hasPrev: page > 1 },
    };
  }

  async getEventById(id: string) {
    return this.prisma.marketEvent.findUnique({
      where: { id },
      include: { stockImpacts: { include: { stock: { include: { listings: true, sector: true } } } } },
    });
  }

  async getEarningsCalendar(from?: string, to?: string) {
    const where: any = {};
    if (from) where.scheduledDate = { gte: new Date(from) };
    if (to) where.scheduledDate = { ...where.scheduledDate, lte: new Date(to) };

    return this.prisma.earningsEvent.findMany({
      where,
      include: { stock: { include: { listings: true, sector: true } } },
      orderBy: { scheduledDate: 'asc' },
    });
  }

  async getCorporateActionsCalendar(from?: string, to?: string) {
    const where: any = {};
    if (from) where.exDate = { gte: new Date(from) };
    if (to) where.exDate = { ...where.exDate, lte: new Date(to) };

    return this.prisma.corporateAction.findMany({
      where,
      include: { stock: { include: { listings: true } } },
      orderBy: { exDate: 'asc' },
    });
  }
}
