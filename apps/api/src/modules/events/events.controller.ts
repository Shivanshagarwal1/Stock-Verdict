import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { EventsService } from './events.service';

@ApiTags('events')
@Controller('events')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class EventsController {
  constructor(private eventsService: EventsService) {}

  @Get()
  @ApiOperation({ summary: 'Get market events with pagination and filters' })
  async getAll(@Query('page') page?: number, @Query('limit') limit?: number, @Query('type') type?: string, @Query('lifecycle') lifecycle?: string) {
    const result = await this.eventsService.getEvents(page, limit, type, lifecycle);
    return { success: true, ...result };
  }

  @Get('earnings')
  @ApiOperation({ summary: 'Get earnings calendar' })
  async getEarnings(@Query('from') from?: string, @Query('to') to?: string) {
    const data = await this.eventsService.getEarningsCalendar(from, to);
    return { success: true, data };
  }

  @Get('corporate-actions')
  @ApiOperation({ summary: 'Get corporate actions calendar' })
  async getCorporateActions(@Query('from') from?: string, @Query('to') to?: string) {
    const data = await this.eventsService.getCorporateActionsCalendar(from, to);
    return { success: true, data };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get event detail' })
  async getById(@Param('id') id: string) {
    const data = await this.eventsService.getEventById(id);
    return { success: true, data };
  }
}
