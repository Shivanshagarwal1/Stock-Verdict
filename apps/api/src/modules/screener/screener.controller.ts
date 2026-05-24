import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ScreenerService } from './screener.service';

@ApiTags('screeners')
@Controller('screeners')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ScreenerController {
  constructor(private screenerService: ScreenerService) {}

  @Get('presets') @ApiOperation({ summary: 'Get preset screeners' })
  async presets() { return { success: true, data: this.screenerService.getPresets() }; }

  @Post('custom') @ApiOperation({ summary: 'Run custom screener' })
  async custom(@Body() body: any) {
    const result = await this.screenerService.runCustomScreener(body.filters || [], body.sortBy, body.sortOrder, body.page, body.limit);
    return { success: true, ...result };
  }
}
