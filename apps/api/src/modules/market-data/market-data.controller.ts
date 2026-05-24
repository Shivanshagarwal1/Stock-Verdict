import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { MarketDataService } from './market-data.service';

@ApiTags('market')
@Controller('market')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class MarketDataController {
  constructor(private marketService: MarketDataService) {}

  @Get('overview') @ApiOperation({ summary: 'Market overview' })
  async overview() { return { success: true, data: await this.marketService.getOverview() }; }

  @Get('gainers') @ApiOperation({ summary: 'Top gainers' })
  async gainers(@Query('limit') limit?: number) { return { success: true, data: await this.marketService.getTopGainers(limit) }; }

  @Get('losers') @ApiOperation({ summary: 'Top losers' })
  async losers(@Query('limit') limit?: number) { return { success: true, data: await this.marketService.getTopLosers(limit) }; }

  @Get('sectors') @ApiOperation({ summary: 'Sector performance' })
  async sectors() { return { success: true, data: await this.marketService.getSectorPerformance() }; }
}
