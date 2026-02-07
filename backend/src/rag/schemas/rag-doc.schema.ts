import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type RagDocDocument = RagDoc & Document;

@Schema()
export class RagDoc {
    @Prop({ required: true })
    title!: string;

    @Prop({ required: true })
    text!: string;

    @Prop({ type: [Number], required: true })
    embedding!: number[];

    // CORRECCIÓN: Tipo explícito para evitar CannotDetermineTypeError
    @Prop({ type: Object })
    metadata: any;
}

export const RagDocSchema = SchemaFactory.createForClass(RagDoc);