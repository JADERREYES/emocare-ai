import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type AdminLogDocument = AdminLog & Document;

@Schema({ timestamps: true })
export class AdminLog {
    @Prop()
    user!: string;

    @Prop()
    action!: string;
}

export const AdminLogSchema = SchemaFactory.createForClass(AdminLog);
