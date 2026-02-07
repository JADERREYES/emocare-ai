import { Controller, Get, UseGuards, Query, Param, Post, Body, Put, Delete } from '@nestjs/common';
import { UsersService } from './users.service';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserStats } from './interfaces/user.interface';

@Controller('users')
@UseGuards(RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('stats')
  @Roles('admin', 'manager')
  async getStats(): Promise<UserStats> {
    return this.usersService.getStats();
  }

  @Get()
  @Roles('admin', 'manager')
  async getUsers(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Query('search') search?: string,
    @Query('role') role?: string,
    @Query('status') status?: string,
  ) {
    return this.usersService.getUsers({
      page: parseInt(page),
      limit: parseInt(limit),
      search,
      role,
      status,
    });
  }

  @Get(':id')
  @Roles('admin', 'manager')
  async getUser(@Param('id') id: string) {
    return this.usersService.findById(id);
  }

  @Post()
  @Roles('admin')
  async createUser(@Body() userData: any) {
    return this.usersService.createUser(userData);
  }

  @Put(':id')
  @Roles('admin')
  async updateUser(@Param('id') id: string, @Body() updateData: any) {
    return this.usersService.updateUser(id, updateData);
  }

  @Delete(':id')
  @Roles('admin')
  async deleteUser(@Param('id') id: string) {
    return this.usersService.deleteUser(id);
  }

  @Post(':id/subscription')
  @Roles('admin')
  async updateSubscription(
    @Param('id') id: string,
    @Body() subscriptionData: any,
  ) {
    return this.usersService.updateSubscription(id, subscriptionData);
  }

  @Get(':id/activity')
  @Roles('admin', 'manager')
  async getUserActivity(@Param('id') id: string) {
    return this.usersService.getUserActivity(id);
  }
}
