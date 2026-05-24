import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ChartsService } from './charts.service';

@ApiTags('charts')
@Controller('charts')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ChartsController {
  constructor(private chartsService: ChartsService) {}

  @Get(':symbol/candles') @ApiOperation({ summary: 'Get OHLCV candle data' })
  async candles(@Param('symbol') symbol: string, @Query('timeframe') tf?: string, @Query('from') from?: string, @Query('to') to?: string) {
    const data = await this.chartsService.getCandles(symbol, tf || '1D', from, to);
    return { success: true, data };
  }

  @Get(':symbol/indicators/:indicator') @ApiOperation({ summary: 'Get indicator overlay' })
  async indicator(@Param('symbol') symbol: string, @Param('indicator') indicator: string) {
    const data = await this.chartsService.getIndicator(symbol, indicator);
    return { success: true, data };
  }
}
