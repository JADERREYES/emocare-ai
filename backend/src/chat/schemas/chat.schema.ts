import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ChatDocument = Chat & Document;

@Schema({ timestamps: true })
export class Chat {
    @Prop({ required: true, index: true })
    userId!: string; // ¡Agregado el signo de exclamación!

    @Prop({ required: true })
    message!: string;

    @Prop({ required: true, enum: ['user', 'assistant'] })
    role!: string;

    @Prop({ type: [Number], index: 'hashed' })
    embedding!: number[];

    @Prop({ type: Object })
    metadata?: Record<string, any>;
}

export const ChatSchema = SchemaFactory.createForClass(Chat);