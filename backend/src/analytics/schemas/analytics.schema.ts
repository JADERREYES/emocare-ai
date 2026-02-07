import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type AnalyticsSnapshotDocument = AnalyticsSnapshot & Document;

export enum AnalyticsPeriod {
    HOURLY = 'hourly',
    DAILY = 'daily',
    WEEKLY = 'weekly',
    MONTHLY = 'monthly',
    YEARLY = 'yearly'
}

// SystemMetrics interface
export interface SystemMetrics {
    cpuUsage: number;
    memoryUsage: {
        rss: number;
        heapTotal: number;
        heapUsed: number;
        external: number;
        arrayBuffers: number;
    };
    uptime: number;
    responseTime: number;
    errorRate: number;
    activeConnections: number;
    database: string;
    aiService: string;
    notificationService: string;
    cacheStatus: string;
    queueStatus: string;
    lastBackup: Date;
    backupSize: string;
    apiLatency: Array<{ endpoint: string; latency: number }>;
    websocketConnections: number;
}

// UserMetrics interface
export interface UserMetrics {
    totalUsers: number;
    activeUsers: number;
    newUsers: number;
    churnedUsers: number;
    retentionRate: number;
    avgWellness: number;
    premiumConversion: number;
    hourlyDistribution: number[];
    demographicDistribution: any;
    wellnessDistribution: {
        critical: number;
        low: number;
        medium: number;
        high: number;
    };
    subscriptionDistribution: {
        trial: number;
        basic: number;
        premium: number;
        enterprise: number;
    };
    growthRate: number;
}

// EngagementMetrics interface
export interface EngagementMetrics {
    totalSessions: number;
    avgSessionDuration: number;
    messagesPerSession: number;
    peakHours: number[];
    popularTopics: string[];
    satisfactionScore: number;
    activeSessions: number;
    emergencyRate: number;
    engagementRate: number;
    avgResponseTime: number;
    userSentiment: any;
}

// RevenueMetrics interface
export interface RevenueMetrics {
    totalRevenue: number;
    mrr: number; // Monthly Recurring Revenue
    arr: number; // Annual Recurring Revenue
    churnRate: number;
    ltv: number; // Lifetime Value
    cac: number; // Customer Acquisition Cost
    arpu: number; // Average Revenue Per User
    conversionRate: number;
    refundRate: number;
    paymentSuccessRate: number;
    revenueGrowth: number;
    forecast: {
        nextMonth: number;
        nextQuarter: number;
        nextYear: number;
        confidence: number;
    };
    dailyRevenue?: number; // Para métricas diarias
}

@Schema({ timestamps: true })
export class AnalyticsSnapshot {
    @Prop({ required: true })
    timestamp: Date;

    @Prop({
        type: String,
        enum: AnalyticsPeriod,
        default: AnalyticsPeriod.HOURLY
    })
    period: AnalyticsPeriod;

    @Prop({ type: Object, required: true })
    userMetrics: UserMetrics;

    @Prop({ type: Object, required: true })
    engagementMetrics: EngagementMetrics;

    @Prop({ type: Object, required: true })
    revenueMetrics: RevenueMetrics;

    @Prop({ type: Object, required: true })
    systemMetrics: SystemMetrics;

    @Prop({ type: Object })
    predictions: any;

    @Prop({ type: Array, default: [] })
    alerts: any[];

    @Prop({ type: Object })
    trends: any;
}

export const AnalyticsSnapshotSchema = SchemaFactory.createForClass(AnalyticsSnapshot);