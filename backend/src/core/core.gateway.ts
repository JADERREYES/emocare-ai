import {
    WebSocketGateway,
    WebSocketServer,
    OnGatewayInit,
} from '@nestjs/websockets';
import { Server } from 'socket.io';
import { Injectable, Logger } from '@nestjs/common';

@WebSocketGateway({ cors: { origin: '*' } })
@Injectable()
export class CoreGateway implements OnGatewayInit {
    private readonly logger = new Logger(CoreGateway.name);

    @WebSocketServer()
    server!: Server;

    afterInit() {
        this.logger.log('CoreGateway initialized (Socket.IO)');
    }

    emitCoreUpdate(payload: { status: string; meta?: any }) {
        this.server.emit('core-update', payload);
        this.logger.debug(`core-update → ${JSON.stringify(payload)}`);
    }
}