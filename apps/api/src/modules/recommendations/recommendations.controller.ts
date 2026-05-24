import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RecommendationsService } from './recommendations.service';

@ApiTags('recommendations')
@Controller('recommendations')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class RecommendationsController {
  constructor(private recService: RecommendationsService) {}

  @Get('feed') @ApiOperation({ summary: 'Get recommendation feed' })
  async feed(@Query('page') page?: number, @Query('limit') limit?: number, @Query('strategyType') strategyType?: string) {
    const result = await this.recService.getFeed(page, limit, strategyType);
    return { success: true, ...result };
  }

  @Get('event-driven') @ApiOperation({ summary: 'Get event-driven recommendations' })
  async eventDriven() { return { success: true, data: await this.recService.getEventDriven() }; }

  @Get(':id') @ApiOperation({ summary: 'Get recommendation detail' })
  async getById(@Param('id') id: string) { return { success: true, data: await this.recService.getById(id) }; }
}
