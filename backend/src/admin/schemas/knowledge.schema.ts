import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type KnowledgeDocument = Knowledge & Document;

@Schema({ timestamps: true })
export class Knowledge {
    @Prop({ required: true })
    title!: string;

    @Prop({ required: true })
    fileName!: string;

    @Prop({ required: true })
    fileType!: string;

    @Prop({ default: 'pending' })
    status!: string;

    @Prop()
    category!: string;

    @Prop({ type: [Number] })
    vectorId?: string;
}

export const KnowledgeSchema = SchemaFactory.createForClass(Knowledge);