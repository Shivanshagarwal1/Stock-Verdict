import { Controller, Get, Patch, Body, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UsersService } from './users.service';

@ApiTags('users')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('profile')
  @ApiOperation({ summary: 'Get user profile' })
  async getProfile(@Req() req: any) {
    const data = await this.usersService.getProfile(req.user.id);
    return { success: true, data };
  }

  @Patch('profile')
  @ApiOperation({ summary: 'Update user profile' })
  async updateProfile(@Req() req: any, @Body() body: any) {
    const data = await this.usersService.updateProfile(req.user.id, body);
    return { success: true, data };
  }

  @Get('risk-profile')
  @ApiOperation({ summary: 'Get risk profile' })
  async getRiskProfile(@Req() req: any) {
    const data = await this.usersService.getRiskProfile(req.user.id);
    return { success: true, data };
  }

  @Patch('risk-profile')
  @ApiOperation({ summary: 'Update risk profile' })
  async updateRiskProfile(@Req() req: any, @Body() body: any) {
    const data = await this.usersService.updateRiskProfile(req.user.id, body);
    return { success: true, data };
  }
}
