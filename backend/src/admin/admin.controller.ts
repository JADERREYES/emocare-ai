import { Controller, Post, Body, Param, UseGuards, Get } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';

@Controller('admin')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) { }

  @Get('stats')
  async getStats() {
    return this.adminService.getStats();
  }

  @Get('users')
  async getAllUsers() {
    return this.adminService.getAllUsers();
  }

  // ✅ CORREGIR ESTOS ENDPOINTS:
  @Post('users/:id/nudge')
  async sendNudge(@Param('id') id: string, @Body('message') message: string) {
    const result = await this.adminService.sendNudge(id, message);
    return {
      success: true,
      message: 'Neural nudge sent successfully',
      data: result
    };
  }

  @Post('users/:id/ghost-mode')
  async toggleGhostMode(@Param('id') id: string, @Body('active') active: boolean) {
    const result = await this.adminService.toggleGhostMode(id, active);
    return {
      success: true,
      message: `Ghost mode ${active ? 'activated' : 'deactivated'}`,
      data: result
    };
  }
}