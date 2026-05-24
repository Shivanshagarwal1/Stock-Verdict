import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AlertsService } from './alerts.service';

@ApiTags('alerts')
@Controller('alerts')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AlertsController {
  constructor(private alertsService: AlertsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all user alerts' })
  async getAll(@Req() req: any) {
    const data = await this.alertsService.getUserAlerts(req.user.id);
    return { success: true, data };
  }

  @Post()
  @ApiOperation({ summary: 'Create alert' })
  async create(@Req() req: any, @Body() body: any) {
    const data = await this.alertsService.createAlert(req.user.id, body);
    return { success: true, data };
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update alert' })
  async update(@Req() req: any, @Param('id') id: string, @Body() body: any) {
    const data = await this.alertsService.updateAlert(req.user.id, id, body);
    return { success: true, data };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete alert' })
  async delete(@Req() req: any, @Param('id') id: string) {
    const data = await this.alertsService.deleteAlert(req.user.id, id);
    return { success: true, data };
  }

  @Get('triggered')
  @ApiOperation({ summary: 'Get triggered alerts' })
  async getTriggered(@Req() req: any) {
    const data = await this.alertsService.getTriggered(req.user.id);
    return { success: true, data };
  }
}
