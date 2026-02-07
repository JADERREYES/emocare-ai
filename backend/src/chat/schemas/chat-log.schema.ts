// backend/src/chat/schemas/chat-log.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ChatLogDocument = ChatLog & Document;

@Schema({ timestamps: true })
export class ChatLog {
  @Prop({ type: Types.ObjectId, required: true })
  userId!: Types.ObjectId;

  @Prop({ required: true })
  userMessage!: string;

  @Prop({ required: true })
  aiResponse!: string;

  @Prop({ default: 'neutral' })
  sentiment!: string;

  @Prop()
  metadata?: Record<string, any>;
}

export const ChatLogSchema = SchemaFactory.createForClass(ChatLog);
