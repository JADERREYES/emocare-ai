// backend/src/socket/websocket.gateway.ts
import {
    WebSocketGateway,
    WebSocketServer,
    SubscribeMessage,
    OnGatewayConnection,
    OnGatewayDisconnect,
    MessageBody,
    ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Injectable, Logger } from '@nestjs/common';
import { UsersService } from '../users/users.service';

@WebSocketGateway({
    cors: {
        origin: '*',
        credentials: true,
    },
    namespace: '/live',
})
@Injectable()
export class WebsocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;

    private readonly logger = new Logger(WebsocketGateway.name);
    private activeConnections = new Map<string, string>(); // userId -> socketId

    constructor(private usersService: UsersService) { }

    // 🔌 Conexión
    async handleConnection(socket: Socket) {
        try {
            const userId = socket.handshake.query.userId as string;
            const userType = socket.handshake.query.type as string; // 'admin' | 'user' | 'mobile'

            if (userId) {
                this.activeConnections.set(userId, socket.id);

                // Actualizar estado online
                if (userType === 'user' || userType === 'mobile') {
                    await this.usersService.setOnlineStatus(userId, true);
                }

                // Unir a room específico
                socket.join(`user:${userId}`);
                if (userType === 'admin') {
                    socket.join('admins');
                }

                this.logger.log(`🔗 ${userType} connected: ${userId}`);
                this.broadcastToAdmins('user_connected', { userId, userType });
            }
        } catch (error) {
            this.logger.error('Connection error:', error);
        }
    }

    // 🔌 Desconexión
    async handleDisconnect(socket: Socket) {
        const userId = this.getUserIdBySocketId(socket.id);

        if (userId) {
            this.activeConnections.delete(userId);

            // Actualizar estado offline
            await this.usersService.setOnlineStatus(userId, false);

            this.logger.log(`🔌 User disconnected: ${userId}`);
            this.broadcastToAdmins('user_disconnected', { userId });
        }
    }

    // 📡 Escuchar mensajes
    @SubscribeMessage('user_typing')
    handleUserTyping(@MessageBody() data: any, @ConnectedSocket() socket: Socket) {
        const { userId, isTyping } = data;
        this.broadcastToAdmins('user_typing', { userId, isTyping });
    }

    @SubscribeMessage('admin_command')
    handleAdminCommand(@MessageBody() data: any, @ConnectedSocket() socket: Socket) {
        const { targetUserId, command, payload } = data;

        // Enviar comando a usuario específico
        this.server.to(`user:${targetUserId}`).emit('admin_message', {
            command,
            payload,
            timestamp: new Date(),
        });

        this.logger.log(`📨 Admin command to ${targetUserId}: ${command}`);
    }

    @SubscribeMessage('user_message')
    handleUserMessage(@MessageBody() data: any, @ConnectedSocket() socket: Socket) {
        const { userId, message, sentiment } = data;

        // Broadcast a admins
        this.broadcastToAdmins('user_message', {
            userId,
            message,
            sentiment,
            timestamp: new Date(),
        });

        // Procesar con AI (simulado)
        const aiResponse = this.generateAIResponse(message, sentiment);

        // Enviar respuesta al usuario
        setTimeout(() => {
            this.server.to(`user:${userId}`).emit('ai_response', {
                message: aiResponse,
                timestamp: new Date(),
            });
        }, 1000);
    }

    // 📢 Métodos de broadcast
    broadcastUserUpdate(data: any) {
        this.server.emit('user_update', data);
        this.broadcastToAdmins('user_update_admin', data);
    }

    broadcastToAdmins(event: string, data: any) {
        this.server.to('admins').emit(event, data);
    }

    broadcastToUser(userId: string, event: string, data: any) {
        this.server.to(`user:${userId}`).emit(event, data);
    }

    // 🎯 Enviar notificación push
    sendNotification(userId: string, notification: any) {
        this.broadcastToUser(userId, 'notification', notification);

        // También enviar a dispositivos móviles
        this.server.emit(`mobile:${userId}`, {
            type: 'notification',
            data: notification,
        });
    }

    // 🔧 Helper Methods
    private getUserIdBySocketId(socketId: string): string | null {
        for (const [userId, sid] of this.activeConnections.entries()) {
            if (sid === socketId) return userId;
        }
        return null;
    }

    private generateAIResponse(message: string, sentiment: string): string {
        const responses = {
            positive: [
                "¡Me alegra verte tan positivo! 😊",
                "Esa es una excelente actitud. ¿Quieres compartir más?",
                "Celebro tu buen estado de ánimo. ¿En qué más puedo ayudarte?"
            ],
            neutral: [
                "Entiendo lo que dices. ¿Quieres profundizar en ese tema?",
                "Gracias por compartir. ¿Cómo te sientes al respecto?",
                "Estoy aquí para escucharte. Cuéntame más si lo deseas."
            ],
            negative: [
                "Lamento que estés pasando por esto. Estoy aquí para apoyarte. 🫂",
                "Es normal tener días difíciles. ¿Quieres hablar de lo que sientes?",
                "Tomemos un respiro juntos. Inhala... exhala... ¿Mejor?"
            ]
        };

        const category = sentiment || 'neutral';
        const options = responses[category] || responses.neutral;
        return options[Math.floor(Math.random() * options.length)];
    }

    // 📊 Métodos para admin panel
    getConnectedUsers(): Array<{ userId: string; socketId: string; type: string }> {
        const users = [];
        for (const [userId, socketId] of this.activeConnections.entries()) {
            users.push({ userId, socketId, type: 'user' });
        }
        return users;
    }

    getSystemStats() {
        return {
            connectedUsers: this.activeConnections.size,
            activeRooms: Array.from(this.server.sockets.adapter.rooms.keys()).length,
            timestamp: new Date(),
        };
    }
}