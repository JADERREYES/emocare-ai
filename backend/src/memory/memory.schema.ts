import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type MemoryDocument = Memory & Document;

@Schema({ timestamps: true })
export class Memory {
    @Prop({ required: true })
    userId!: string;

    @Prop({ default: '' })
    summary!: string;

    @Prop({ default: 'neutral' })
    emotion!: string;

    @Prop({ type: [Number], default: [] })
    embedding!: number[];

    @Prop()
    source?: string;
}

export const MemorySchema = SchemaFactory.createForClass(Memory);
