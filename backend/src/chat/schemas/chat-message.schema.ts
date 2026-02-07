// backend/src/chat/schemas/chat-message.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export enum MessageType {
    USER = 'user',
    AI = 'ai',
    SYSTEM = 'system',
}

export enum MessageStatus {
    SENT = 'sent',
    DELIVERED = 'delivered',
    READ = 'read',
    FAILED = 'failed',
}

export interface SentimentAnalysis {
    label: string;
    score: number;
    emotions: string[];
    confidence: number;
}

export interface WellnessImpact {
    scoreChange: number;
    reason: string;
    timestamp: Date;
}

@Schema({ timestamps: true, collection: 'chat_messages' })
export class ChatMessage extends Document {
    @Prop({ default: () => uuidv4() })
    messageId: string;

    @Prop({ required: true })
    userId: string;

    @Prop({ required: true })
    sessionId: string;

    @Prop({ type: String, enum: MessageType, required: true })
    type: MessageType;

    @Prop({ required: true })
    content: string;

    @Prop({ type: Object })
    sentiment: SentimentAnalysis;

    @Prop({ type: Object })
    wellnessImpact: WellnessImpact;

    @Prop({ type: String, enum: MessageStatus, default: MessageStatus.SENT })
    status: MessageStatus;

    @Prop({ default: 0 })
    tokens: number;

    @Prop({ default: 0 })
    responseTime: number;

    @Prop({ default: 'gemini-pro' })
    aiModel: string;

    @Prop({ type: Object, default: {} })
    metadata: {
        ipAddress: string;
        userAgent: string;
        deviceType: string;
        location: {
            lat: number;
            lng: number;
            accuracy: number;
        };
        contextTags: string[];
        flagged: boolean;
        flagReason: string;
        priority: 'low' | 'medium' | 'high' | 'urgent';
    };

    @Prop({ type: [String], default: [] })
    suggestedActions: string[];

    @Prop({ type: [String], default: [] })
    resources: string[];

    @Prop({ default: false })
    isEmergency: boolean;

    @Prop({ default: false })
    needsFollowUp: boolean;

    @Prop({ type: Date })
    followUpDate: Date;

    @Prop({ type: Object, default: {} })
    analytics: {
        engagementScore: number;
        helpfulness: number;
        satisfaction: number;
        replyRate: number;
    };
}

export const ChatMessageSchema = SchemaFactory.createForClass(ChatMessage);

// Índices
ChatMessageSchema.index({ userId: 1, createdAt: -1 });
ChatMessageSchema.index({ sessionId: 1, createdAt: 1 });
ChatMessageSchema.index({ 'sentiment.label': 1 });
ChatMessageSchema.index({ 'metadata.flagged': 1 });
ChatMessageSchema.index({ isEmergency: 1 });
ChatMessageSchema.index({ createdAt: -1 });
ChatMessageSchema.index({ userId: 1, type: 1 });