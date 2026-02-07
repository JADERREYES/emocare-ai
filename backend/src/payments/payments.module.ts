import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';
import { User, UserSchema } from '../users/schemas/user.schema';
import { SocketModule } from '../socket/socket.module';

@Module({
  imports: [
    // FIX: Provee el UserModel al contexto de este módulo
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
    SocketModule,
  ],
  controllers: [PaymentsController],
  providers: [PaymentsService],
})
export class PaymentsModule { }