// backend/src/users/schemas/user.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export enum UserStatus {
    ACTIVE = 'active',
    INACTIVE = 'inactive',
    SUSPENDED = 'suspended',
    BANNED = 'banned',
}

export enum UserRole {
    USER = 'user',
    PREMIUM = 'premium',
    THERAPIST = 'therapist',
    ADMIN = 'admin',
    SUPER_ADMIN = 'super_admin',
}

export enum SubscriptionStatus {
    TRIAL = 'trial',
    BASIC = 'basic',
    PREMIUM = 'premium',
    ENTERPRISE = 'enterprise',
}

export enum EmotionalState {
    LOW = 'low',
    MEDIUM = 'medium',
    HIGH = 'high',
    CRITICAL = 'critical',
}

@Schema({ timestamps: true, collection: 'users' })
export class User extends Document {
    @Prop({ default: () => uuidv4() })
    userId: string;

    @Prop({ required: true })
    name: string;

    @Prop({ required: true, unique: true, lowercase: true })
    email: string;

    @Prop({ required: true })
    password: string;

    @Prop({ default: '' })
    avatar: string;

    @Prop({ default: '' })
    phone: string;

    @Prop({ default: '' })
    country: string;

    @Prop({ default: 18 })
    age: number;

    @Prop({ default: 'not_specified' })
    gender: string;

    @Prop({ type: [String], default: [] })
    interests: string[];

    @Prop({ type: [String], default: [] })
    conditions: string[];

    @Prop({ default: 50 })
    wellnessScore: number;

    @Prop({ type: String, enum: EmotionalState, default: EmotionalState.MEDIUM })
    emotionalState: EmotionalState;

    @Prop({
        type: String,
        enum: SubscriptionStatus,
        default: SubscriptionStatus.TRIAL,
    })
    subscription: SubscriptionStatus;

    @Prop({ default: Date.now })
    subscriptionExpires: Date;

    @Prop({
        type: String,
        enum: UserRole,
        default: UserRole.USER,
    })
    role: UserRole;

    @Prop({
        type: String,
        enum: UserStatus,
        default: UserStatus.ACTIVE,
    })
    status: UserStatus;

    @Prop({ default: false })
    isOnline: boolean;

    @Prop({ default: Date.now })
    lastActive: Date;

    @Prop({ default: 0 })
    totalInteractions: number;

    @Prop({ default: 0 })
    totalSessions: number;

    @Prop({ default: 0 })
    totalMinutes: number;

    @Prop({ default: 0 })
    streakDays: number;

    @Prop({ default: Date.now })
    lastStreakDate: Date;

    @Prop({
        type: Object,
        default: {
            theme: 'light',
            notifications: true,
            language: 'es',
            aiPersonality: 'empathetic',
            dailyReminders: true,
            emergencyContacts: [],
            privacyLevel: 'standard',
        },
    })
    preferences: {
        theme: string;
        notifications: boolean;
        language: string;
        aiPersonality: string;
        dailyReminders: boolean;
        emergencyContacts: string[];
        privacyLevel: string;
    };

    @Prop({ type: Object, default: {} })
    metadata: {
        registrationSource: string;
        lastLoginIp: string;
        deviceInfo: string;
        timezone: string;
        lastKnownLocation: {
            lat: number;
            lng: number;
            city: string;
            country: string;
        };
    };

    @Prop({ default: '' })
    emergencyContact: string;

    @Prop({ default: '' })
    therapistNotes: string;

    @Prop({ default: '' })
    adminNotes: string;

    @Prop({ default: false })
    emailVerified: boolean;

    @Prop({ default: false })
    phoneVerified: boolean;

    @Prop({ type: Date })
    lastLogin: Date;

    @Prop({ type: Date })
    lastPasswordChange: Date;

    @Prop({ type: [String], default: [] })
    passwordHistory: string[];

    @Prop({ default: 0 })
    failedLoginAttempts: number;

    @Prop({ type: Date })
    lockedUntil: Date;

    @Prop({ type: Object, default: {} })
    analytics: {
        avgSessionDuration: number;
        favoriteExercises: string[];
        commonEmotions: string[];
        improvementRate: number;
        engagementScore: number;
    };

    @Prop({ type: Object, default: {} })
    billing: {
        stripeCustomerId: string;
        stripeSubscriptionId: string;
        lastPaymentDate: Date;
        nextPaymentDate: Date;
        paymentMethod: string;
        billingAddress: {
            line1: string;
            line2: string;
            city: string;
            state: string;
            postalCode: string;
            country: string;
        };
    };
}

export const UserSchema = SchemaFactory.createForClass(User);

// Índices
UserSchema.index({ email: 1 }, { unique: true });
UserSchema.index({ wellnessScore: 1 });
UserSchema.index({ emotionalState: 1 });
UserSchema.index({ subscription: 1 });
UserSchema.index({ status: 1 });
UserSchema.index({ isOnline: 1 });
UserSchema.index({ lastActive: -1 });
UserSchema.index({ createdAt: -1 });
UserSchema.index({ 'metadata.lastKnownLocation': '2dsphere' });