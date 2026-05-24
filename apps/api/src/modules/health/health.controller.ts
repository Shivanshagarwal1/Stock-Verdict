import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PrismaService } from '../../database/prisma.service';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private prisma: PrismaService) {}

  @Get('status')
  @ApiOperation({ summary: 'Health check' })
  async status() {
    const dbOk = await this.checkDb();
    return {
      success: true,
      data: {
        status: dbOk ? 'healthy' : 'degraded',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        services: {
          database: dbOk ? 'connected' : 'disconnected',
          api: 'running',
        },
      },
    };
  }

  @Get('ready')
  @ApiOperation({ summary: 'Readiness check' })
  async ready() {
    const dbOk = await this.checkDb();
    return { ready: dbOk };
  }

  private async checkDb(): Promise<boolean> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }
}
