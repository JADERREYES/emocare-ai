// backend/src/analytics/analytics.controller.ts
import { Controller, Get, Query } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';

interface RealTimeMetricsResponse {
  userMetrics: any;
  engagementMetrics: any;
  revenueMetrics: any;
  systemMetrics: any;
  predictions: any;
  alerts: any[];
  trends: any;
  timestamp: Date;
}

@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) { }

  @Get('realtime')
  async getRealTimeMetrics(@Query('forceRefresh') forceRefresh?: string): Promise<RealTimeMetricsResponse> {
    return this.analyticsService.getRealTimeMetrics(forceRefresh === 'true') as Promise<RealTimeMetricsResponse>;
  }

  @Get('historical')
  async getHistoricalData(
    @Query('range') range: 'day' | 'week' | 'month' | 'year' | 'custom' = 'day',
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const filters: any = {};
    if (startDate) filters.startDate = new Date(startDate);
    if (endDate) filters.endDate = new Date(endDate);

    return this.analyticsService.getHistoricalData(range, filters);
  }

  @Get('health')
  async healthCheck() {
    return this.analyticsService.healthCheck();
  }
}