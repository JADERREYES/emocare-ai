import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type EmbeddingDocument = Embedding & Document;

@Schema({ timestamps: true })
export class Embedding {
    @Prop({ required: true })
    text!: string;

    @Prop({ type: [Number], required: true })
    vector!: number[];

    @Prop({ required: true })
    source!: string;
}

export const EmbeddingSchema = SchemaFactory.createForClass(Embedding);
