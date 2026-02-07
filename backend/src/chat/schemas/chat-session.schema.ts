// backend/src/chat/schemas/chat-session.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export enum SessionStatus {
    ACTIVE = 'active',
    PAUSED = 'paused',
    COMPLETED = 'completed',
    ABANDONED = 'abandoned',
    TIMEOUT = 'timeout',
}

export interface SessionAnalytics {
    avgResponseTime: number;
    avgMessageLength: number;
    sentimentTrend: {
        engagementScore: number;
        positive: number;
        neutral: number;
        negative: number;
    };
    wellnessChange: number;
    engagementScore: number;
    topics: string[];
}

@Schema({ timestamps: true, collection: 'chat_sessions' })
export class ChatSession extends Document {
    @Prop({ default: () => uuidv4() })
    sessionId: string;

    @Prop({ required: true })
    userId: string;

    @Prop({ required: true, default: Date.now })
    startTime: Date;

    @Prop({ type: Date })
    endTime: Date;

    @Prop({ default: 0 })
    duration: number;

    @Prop({ default: 0 })
    messageCount: number;

    @Prop({ type: String, enum: SessionStatus, default: SessionStatus.ACTIVE })
    status: SessionStatus;

    @Prop({ type: [Number], default: [] })
    wellnessTrend: number[];

    @Prop({ type: [String], default: [] })
    topics: string[];

    @Prop({ type: [String], default: [] })
    emotions: string[];

    @Prop({ type: Object, default: {} })
    analytics: SessionAnalytics;

    @Prop({ default: '' })
    summary: string;

    @Prop({ type: [String], default: [] })
    keyInsights: string[];

    @Prop({ type: [String], default: [] })
    recommendations: string[];

    @Prop({ type: Object, default: {} })
    metadata: {
        deviceType: string;
        browser: string;
        os: string;
        ipAddress: string;
        location: {
            lat: number;
            lng: number;
            city: string;
            country: string;
        };
        referralSource: string;
        campaign: string;
    };

    @Prop({ default: false })
    escalated: boolean;

    @Prop({ type: String })
    escalatedTo: string;

    @Prop({ type: Date })
    escalationTime: Date;

    @Prop({ default: false })
    requiresFollowUp: boolean;

    @Prop({ type: Date })
    followUpDate: Date;

    @Prop({ type: Object, default: {} })
    satisfaction: {
        rating: number;
        feedback: string;
        timestamp: Date;
    };

    @Prop({ default: 0 })
    totalTokens: number;

    @Prop({ default: 0 })
    estimatedCost: number;
}

export const ChatSessionSchema = SchemaFactory.createForClass(ChatSession);

// Índices
ChatSessionSchema.index({ userId: 1, startTime: -1 });
ChatSessionSchema.index({ status: 1 });
ChatSessionSchema.index({ startTime: -1 });
ChatSessionSchema.index({ 'metadata.location': '2dsphere' });
ChatSessionSchema.index({ escalated: 1 });
ChatSessionSchema.index({ requiresFollowUp: 1 });