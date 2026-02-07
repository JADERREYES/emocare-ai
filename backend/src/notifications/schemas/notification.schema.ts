// backend/src/notifications/schemas/notification.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export enum NotificationType {
    SYSTEM = 'system',
    ALERT = 'alert',
    REMINDER = 'reminder',
    UPDATE = 'update',
    PROMOTIONAL = 'promotional',
    EMERGENCY = 'emergency',
    ACHIEVEMENT = 'achievement',
    SOCIAL = 'social',
}

export enum NotificationPriority {
    LOW = 'low',
    NORMAL = 'normal',
    HIGH = 'high',
    URGENT = 'urgent',
}

export enum NotificationChannel {
    PUSH = 'push',
    EMAIL = 'email',
    SMS = 'sms',
    IN_APP = 'in_app',
    WHATSAPP = 'whatsapp',
}

export enum NotificationStatus {
    DRAFT = 'draft',
    SCHEDULED = 'scheduled',
    SENDING = 'sending',
    SENT = 'sent',
    DELIVERED = 'delivered',
    READ = 'read',
    FAILED = 'failed',
    CANCELLED = 'cancelled',
}

export interface DeliveryStatus {
    push?: {
        status: 'pending' | 'sent' | 'delivered' | 'failed';
        sentAt?: Date;
        deliveredAt?: Date;
        error?: string;
        deviceToken?: string;
    };
    email?: {
        status: 'pending' | 'sent' | 'delivered' | 'failed';
        sentAt?: Date;
        deliveredAt?: Date;
        error?: string;
        messageId?: string;
    };
    sms?: {
        status: 'pending' | 'sent' | 'delivered' | 'failed';
        sentAt?: Date;
        deliveredAt?: Date;
        error?: string;
        messageId?: string;
    };
    in_app?: {
        status: 'pending' | 'sent' | 'delivered' | 'read' | 'failed';
        sentAt?: Date;
        deliveredAt?: Date;
        readAt?: Date;
        error?: string;
    };
}

@Schema({ timestamps: true, collection: 'notifications' })
export class Notification extends Document {
    @Prop({ default: () => uuidv4() })
    notificationId: string;

    @Prop({ required: true })
    userId: string;

    @Prop({ type: String, enum: NotificationType, required: true })
    type: NotificationType;

    @Prop({ required: true })
    title: string;

    @Prop({ required: true })
    message: string;

    @Prop({ type: Object, default: {} })
    data: any;

    @Prop({ type: String, enum: NotificationPriority, default: NotificationPriority.NORMAL })
    priority: NotificationPriority;

    @Prop({ type: [String], enum: NotificationChannel, default: [NotificationChannel.IN_APP] })
    channels: NotificationChannel[];

    @Prop({ type: String, enum: NotificationStatus, default: NotificationStatus.DRAFT })
    status: NotificationStatus;

    @Prop({ type: Object, default: {} })
    deliveryStatus: DeliveryStatus;

    @Prop({ type: Date })
    scheduledFor: Date;

    @Prop({ type: Date })
    sentAt: Date;

    @Prop({ type: Date })
    expiresAt: Date;

    @Prop({ default: false })
    read: boolean;

    @Prop({ type: Date })
    readAt: Date;

    @Prop({ default: false })
    archived: boolean;

    @Prop({ type: Date })
    archivedAt: Date;

    @Prop({ type: Object, default: {} })
    metadata: {
        campaignId: string;
        segment: string;
        templateId: string;
        ackRequired: boolean;
        ttl: number;
        badge: number;
        sound: string;
        imageUrl: string;
        deepLink: string;
        category: string;
        threadId: string;
    };

    @Prop({ type: Object, default: {} })
    analytics: {
        deliveryRate: number;
        openRate: number;
        clickRate: number;
        conversionRate: number;
        unsubscriptions: number;
        complaints: number;
    };

    @Prop({ default: 0 })
    retryCount: number;

    @Prop({ type: Date })
    nextRetryAt: Date;

    @Prop({ type: String })
    error: string;
}

export const NotificationSchema = SchemaFactory.createForClass(Notification);

// Índices
NotificationSchema.index({ userId: 1, createdAt: -1 });
NotificationSchema.index({ userId: 1, read: 1 });
NotificationSchema.index({ type: 1, status: 1 });
NotificationSchema.index({ scheduledFor: 1, status: 1 });
NotificationSchema.index({ createdAt: -1 });
NotificationSchema.index({ 'metadata.campaignId': 1 });
NotificationSchema.index({ channels: 1 });