import { Controller, Get, Post, Patch, Param, Body, Query, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OrdersService } from './orders.service';

@ApiTags('orders')
@Controller('orders')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @Post()
  @ApiOperation({ summary: 'Place a new order' })
  async place(@Req() req: any, @Body() body: any) {
    const data = await this.ordersService.placeOrder(req.user.id, body);
    return { success: true, data };
  }

  @Get()
  @ApiOperation({ summary: 'Get order book' })
  async getAll(@Req() req: any, @Query('status') status?: string) {
    const data = await this.ordersService.getOrders(req.user.id, status);
    return { success: true, data };
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: 'Cancel a pending order' })
  async cancel(@Req() req: any, @Param('id') id: string) {
    const data = await this.ordersService.cancelOrder(req.user.id, id);
    return { success: true, data };
  }

  @Get('trades')
  @ApiOperation({ summary: 'Get trade book' })
  async getTrades(@Req() req: any) {
    const data = await this.ordersService.getTrades(req.user.id);
    return { success: true, data };
  }
}
