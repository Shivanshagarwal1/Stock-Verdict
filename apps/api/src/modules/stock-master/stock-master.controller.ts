import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { StockMasterService } from './stock-master.service';

@ApiTags('stocks')
@Controller('stocks')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class StockMasterController {
  constructor(private stockService: StockMasterService) {}

  @Get('search')
  @ApiOperation({ summary: 'Search stocks by name, symbol, or ISIN' })
  async search(@Query('q') query: string) {
    const data = await this.stockService.search(query || '');
    return { success: true, data };
  }

  @Get('sectors')
  @ApiOperation({ summary: 'Get all sectors with industries' })
  async getSectors() {
    const data = await this.stockService.getSectors();
    return { success: true, data };
  }

  @Get()
  @ApiOperation({ summary: 'List stocks with filters' })
  async getAll(@Query('page') page?: number, @Query('limit') limit?: number, @Query('sector') sector?: string, @Query('cap') cap?: string, @Query('fno') fno?: boolean) {
    const result = await this.stockService.getStocks(page, limit, sector, cap, fno);
    return { success: true, ...result };
  }

  @Get(':symbol/detail')
  @ApiOperation({ summary: 'Get comprehensive stock detail' })
  async getDetail(@Param('symbol') symbol: string) {
    const data = await this.stockService.getStockDetail(symbol);
    return { success: true, data };
  }

  @Get(':symbol/fundamentals')
  @ApiOperation({ summary: 'Get stock fundamentals' })
  async getFundamentals(@Param('symbol') symbol: string) {
    const data = await this.stockService.getStockFundamentals(symbol);
    return { success: true, data };
  }

  @Get(':symbol/technicals')
  @ApiOperation({ summary: 'Get stock technicals' })
  async getTechnicals(@Param('symbol') symbol: string) {
    const data = await this.stockService.getStockTechnicals(symbol);
    return { success: true, data };
  }

  @Get(':symbol/patterns')
  @ApiOperation({ summary: 'Get detected chart patterns' })
  async getPatterns(@Param('symbol') symbol: string) {
    const data = await this.stockService.getStockPatterns(symbol);
    return { success: true, data };
  }

  @Get(':symbol/peers')
  @ApiOperation({ summary: 'Get peer companies' })
  async getPeers(@Param('symbol') symbol: string) {
    const data = await this.stockService.getStockPeers(symbol);
    return { success: true, data };
  }
}
