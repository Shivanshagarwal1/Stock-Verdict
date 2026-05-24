import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class AlertsService {
  constructor(private prisma: PrismaService) {}

  async getUserAlerts(userId: string) {
    return this.prisma.alert.findMany({
      where: { userId },
      include: { stock: { include: { listings: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createAlert(userId: string, data: { stockId: string; alertType: string; condition: any; deliveryChannels?: string[] }) {
    return this.prisma.alert.create({
      data: {
        userId,
        stockId: data.stockId,
        alertType: data.alertType,
        condition: data.condition,
        deliveryChannels: data.deliveryChannels || ['in_app'],
      },
      include: { stock: { include: { listings: true } } },
    });
  }

  async updateAlert(userId: string, alertId: string, data: any) {
    const alert = await this.prisma.alert.findFirst({ where: { id: alertId, userId } });
    if (!alert) throw new NotFoundException('Alert not found');

    return this.prisma.alert.update({ where: { id: alertId }, data });
  }

  async deleteAlert(userId: string, alertId: string) {
    const alert = await this.prisma.alert.findFirst({ where: { id: alertId, userId } });
    if (!alert) throw new NotFoundException('Alert not found');

    await this.prisma.alert.delete({ where: { id: alertId } });
    return { message: 'Alert deleted' };
  }

  async getTriggered(userId: string) {
    return this.prisma.alert.findMany({
      where: { userId, isTriggered: true },
      include: { stock: { include: { listings: true } } },
      orderBy: { triggeredAt: 'desc' },
    });
  }
}
