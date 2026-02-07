import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument } from 'mongoose';

export type TransactionDocument = HydratedDocument<Transaction>;

@Schema({ timestamps: true })
export class Transaction {
    @Prop({ required: true })
    userId!: string;

    @Prop({ required: true, unique: true })
    reference!: string;

    @Prop({ required: true })
    amount!: number;

    @Prop({ default: 'PENDING' })
    status!: 'PENDING' | 'SUCCESS' | 'FAILED';

    @Prop({ type: Object })
    gatewayResponse?: any;
}

export const TransactionSchema = SchemaFactory.createForClass(Transaction);