import { Controller, Get, Post, Delete, Param, Body, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { WatchlistService } from './watchlist.service';

@ApiTags('watchlists')
@Controller('watchlists')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class WatchlistController {
  constructor(private wlService: WatchlistService) {}

  @Get() @ApiOperation({ summary: 'Get all user watchlists' })
  async getAll(@Req() req: any) { return { success: true, data: await this.wlService.getUserWatchlists(req.user.id) }; }

  @Get(':id') @ApiOperation({ summary: 'Get watchlist detail' })
  async getOne(@Req() req: any, @Param('id') id: string) { return { success: true, data: await this.wlService.getWatchlist(req.user.id, id) }; }

  @Post() @ApiOperation({ summary: 'Create watchlist' })
  async create(@Req() req: any, @Body() body: any) { return { success: true, data: await this.wlService.create(req.user.id, body) }; }

  @Post(':id/items') @ApiOperation({ summary: 'Add stock to watchlist' })
  async addItem(@Req() req: any, @Param('id') id: string, @Body() body: any) { return { success: true, data: await this.wlService.addItem(req.user.id, id, body.stockId) }; }

  @Delete(':id/items/:itemId') @ApiOperation({ summary: 'Remove from watchlist' })
  async removeItem(@Req() req: any, @Param('id') id: string, @Param('itemId') itemId: string) { return { success: true, data: await this.wlService.removeItem(req.user.id, id, itemId) }; }
}
