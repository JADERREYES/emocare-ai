import { Module } from '@nestjs/common';
import { SocketGateway } from './socket.gateway';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { UsersModule } from '../users/users.module';

@Module({
    imports: [
        EventEmitterModule,
        UsersModule,
    ],
    providers: [SocketGateway],
    exports: [SocketGateway],
})
export class SocketModule { }