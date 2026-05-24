import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PortfolioService } from './portfolio.service';

@ApiTags('portfolio')
@Controller('portfolio')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PortfolioController {
  constructor(private portfolioService: PortfolioService) {}

  @Get('summary')
  @ApiOperation({ summary: 'Get portfolio summary with allocation' })
  async getSummary(@Req() req: any) {
    const data = await this.portfolioService.getSummary(req.user.id);
    return { success: true, data };
  }

  @Get('holdings')
  @ApiOperation({ summary: 'Get holdings' })
  async getHoldings(@Req() req: any) {
    const data = await this.portfolioService.getHoldings(req.user.id);
    return { success: true, data };
  }

  @Get('positions')
  @ApiOperation({ summary: 'Get positions' })
  async getPositions(@Req() req: any) {
    const data = await this.portfolioService.getPositions(req.user.id);
    return { success: true, data };
  }
}
