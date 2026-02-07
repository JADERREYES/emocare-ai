import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type SystemSettingsDocument = SystemSettings & Document;

@Schema({ timestamps: true })
export class SystemSettings {
    @Prop({ default: 9.99 })
    subscriptionPrice!: number;

    @Prop({ default: 'USD' })
    currency!: string;

    @Prop({ default: 3 })
    trialDays!: number;
}

export const SystemSettingsSchema = SchemaFactory.createForClass(SystemSettings);