import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class User extends Document {
    @Prop({ required: true, unique: true })
    email: string;

    @Prop({ required: true })
    password: string;

    @Prop()
    name?: string;

    @Prop({ default: false })
    emailVerified: boolean;

    @Prop()
    phone?: string;

    @Prop({ default: false })
    phoneVerified: boolean;

    // Agrega otras propiedades según sea necesario
}

export const UserSchema = SchemaFactory.createForClass(User);