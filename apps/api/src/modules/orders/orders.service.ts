import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  async placeOrder(userId: string, data: {
    stockId: string;
    orderType: string;
    productType: string;
    instrumentType?: string;
    side: string;
    quantity: number;
    price?: number;
    triggerPrice?: number;
  }) {
    const stock = await this.prisma.stock.findUnique({
      where: { id: data.stockId },
      include: { listings: true, technicals: { orderBy: { date: 'desc' }, take: 1 } },
    });
    if (!stock) throw new NotFoundException('Stock not found');

    const portfolio = await this.prisma.portfolio.findFirst({ where: { userId } });
    if (!portfolio) throw new BadRequestException('No portfolio found');

    const ltp = Number(stock.technicals?.[0]?.closePrice || data.price || 100);

    // Mock broker: instant fill for market orders
    const isMarketOrder = data.orderType === 'market';
    const executedPrice = isMarketOrder ? ltp : data.price;
    const status = isMarketOrder ? 'executed' : 'pending';

    const order = await this.prisma.order.create({
      data: {
        userId,
        portfolioId: portfolio.id,
        stockId: data.stockId,
        orderType: data.orderType,
        productType: data.productType,
        instrumentType: data.instrumentType || 'equity',
        side: data.side,
        quantity: data.quantity,
        price: data.price,
        triggerPrice: data.triggerPrice,
        status,
        executedQuantity: isMarketOrder ? data.quantity : 0,
        executedPrice: isMarketOrder ? executedPrice : null,
        isPaperTrade: true,
        brokerAdapter: 'mock',
        placedAt: new Date(),
        executedAt: isMarketOrder ? new Date() : null,
      },
    });

    // If market order executed, create trade and update holdings
    if (isMarketOrder && executedPrice) {
      await this.prisma.trade.create({
        data: {
          orderId: order.id,
          userId,
          stockId: data.stockId,
          side: data.side,
          quantity: data.quantity,
          price: executedPrice,
          exchangeTradeId: `MOCK-${uuidv4().substring(0, 8)}`,
          tradedAt: new Date(),
        },
      });

      // Update holdings
      if (data.side === 'buy' && data.productType === 'CNC') {
        const existingHolding = await this.prisma.holding.findFirst({
          where: { portfolioId: portfolio.id, stockId: data.stockId },
        });

        if (existingHolding) {
          const totalQty = existingHolding.quantity + data.quantity;
          const totalValue = Number(existingHolding.investedValue) + (executedPrice * data.quantity);
          const avgPrice = totalValue / totalQty;

          await this.prisma.holding.update({
            where: { id: existingHolding.id },
            data: {
              quantity: totalQty,
              avgBuyPrice: avgPrice,
              investedValue: totalValue,
              currentPrice: ltp,
              currentValue: totalQty * ltp,
              pnl: (totalQty * ltp) - totalValue,
              pnlPct: ((ltp - avgPrice) / avgPrice) * 100,
            },
          });
        } else {
          await this.prisma.holding.create({
            data: {
              portfolioId: portfolio.id,
              stockId: data.stockId,
              quantity: data.quantity,
              avgBuyPrice: executedPrice,
              currentPrice: ltp,
              investedValue: executedPrice * data.quantity,
              currentValue: ltp * data.quantity,
              pnl: (ltp - executedPrice) * data.quantity,
              pnlPct: ((ltp - executedPrice) / executedPrice) * 100,
              productType: data.productType,
            },
          });
        }
      }

      // Update funds ledger
      const amount = executedPrice * data.quantity;
      await this.prisma.fundsLedger.create({
        data: {
          userId,
          portfolioId: portfolio.id,
          type: data.side,
          amount: data.side === 'buy' ? -amount : amount,
          balanceAfter: Number(portfolio.currentValue || 0) + (data.side === 'buy' ? -amount : amount),
          referenceId: order.id,
          description: `${data.side.toUpperCase()} ${data.quantity} x ${stock.companyName} @ ₹${executedPrice}`,
        },
      });
    }

    return order;
  }

  async getOrders(userId: string, status?: string) {
    const where: any = { userId };
    if (status) where.status = status;

    return this.prisma.order.findMany({
      where,
      include: { stock: { include: { listings: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async cancelOrder(userId: string, orderId: string) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId, status: 'pending' },
    });
    if (!order) throw new NotFoundException('Order not found or cannot be cancelled');

    return this.prisma.order.update({
      where: { id: orderId },
      data: { status: 'cancelled' },
    });
  }

  async getTrades(userId: string) {
    return this.prisma.trade.findMany({
      where: { userId },
      include: { order: { include: { stock: { include: { listings: true } } } } },
      orderBy: { tradedAt: 'desc' },
      take: 100,
    });
  }
}
