import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

// ============ ENUMS ============
export enum SubscriptionStatus {
    ACTIVE = 'active',
    EXPIRED = 'expired',
    TRIAL = 'trial',
    CANCELLED = 'cancelled',
    BANNED = 'banned',
}

export enum UserRole {
    USER = 'user',
    ADMIN = 'admin',
    MODERATOR = 'moderator',
}

export enum GenderIdentity {
    MALE = 'male',
    FEMALE = 'female',
    NON_BINARY = 'non_binary',
    TRANSGENDER = 'transgender',
    GENDERQUEER = 'genderqueer',
    GENDERFLUID = 'genderfluid',
    AGENDER = 'agender',
    BIGENDER = 'bigender',
    TWO_SPIRIT = 'two_spirit',
    OTHER = 'other',
    PREFER_NOT_TO_SAY = 'prefer_not_to_say',
}

// ============ ESQUEMA ============
@Schema({ timestamps: true })
export class User extends Document {
    // ✅ AGREGAR ! A PROPIEDADES REQUERIDAS
    @Prop({ required: true, unique: true })
    email!: string; // <-- ¡AGREGAR ! AQUÍ!

    @Prop({ required: true })
    name!: string; // <-- ¡AGREGAR ! AQUÍ!

    @Prop()
    password?: string;

    @Prop({
        type: String,
        enum: SubscriptionStatus,
        default: SubscriptionStatus.TRIAL
    })
    subscriptionStatus!: SubscriptionStatus; // <-- ¡AGREGAR ! AQUÍ!

    @Prop({
        type: String,
        enum: UserRole,
        default: UserRole.USER
    })
    role!: UserRole; // <-- ¡AGREGAR ! AQUÍ!

    @Prop({
        type: String,
        enum: GenderIdentity
    })
    genderIdentity?: GenderIdentity;

    @Prop({ default: 0 })
    wellnessScore?: number;

    @Prop()
    lastWellnessUpdate?: Date;

    @Prop({ default: 0 })
    interactionCount?: number;

    @Prop()
    lastInteraction?: Date;

    @Prop({ default: false })
    isAdmin?: boolean;

    @Prop()
    lastPaymentDate?: Date;

    @Prop()
    trialEndDate?: Date;

    @Prop({ default: false })
    isActive?: boolean;

    @Prop()
    lastLogin?: Date;

    @Prop()
    avatar?: string;

    @Prop({ type: Object })
    preferences?: {
        theme?: string;
        notifications?: boolean;
        language?: string;
    };
}

// ============ EXPORTS ============
export const UserSchema = SchemaFactory.createForClass(User);

// Type alias para UserDocument (User combinado con Document de Mongoose)
export type UserDocument = User & Document;

// Interface para uso sin Mongoose
export interface IUser {
    _id?: any;
    email: string;
    name: string;
    password?: string;
    subscriptionStatus: SubscriptionStatus;
    role: UserRole;
    genderIdentity?: GenderIdentity;
    wellnessScore?: number;
    lastWellnessUpdate?: Date;
    interactionCount?: number;
    lastInteraction?: Date;
    isAdmin?: boolean;
    lastPaymentDate?: Date;
    trialEndDate?: Date;
    isActive?: boolean;
    lastLogin?: Date;
    avatar?: string;
    preferences?: {
        theme?: string;
        notifications?: boolean;
        language?: string;
    };
    createdAt?: Date;
    updatedAt?: Date;
}

// Helper function
export function getUserStringId(user: User | IUser): string {
    return (user as any)._id?.toString() || (user as any).id?.toString() || '';
}