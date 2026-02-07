// backend/src/socket/socket.gateway.ts
import {
    WebSocketGateway,
    WebSocketServer,
    SubscribeMessage,
    MessageBody,
    ConnectedSocket,
    OnGatewayConnection,
    OnGatewayDisconnect,
    OnGatewayInit,
    WsException,
} from '@nestjs/websockets';
import { Logger, UseGuards } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { EventEmitter2 } from '@nestjs/event-emitter';

import { UsersService } from '../users/users.service';
import { WsJwtGuard } from '../common/guards/ws-jwt.guard';

interface SocketUser {
    userId: string;
    socketId: string;
    userRole: string;
    connectedAt: Date;
    lastActivity: Date;
    room?: string;
}

interface WebSocketMessage {
    type: string;
    data: any;
    timestamp: number;
    messageId?: string;
}

@WebSocketGateway({
    cors: {
        origin: process.env.FRONTEND_URL || 'http://localhost:3000',
        credentials: true,
    },
    namespace: 'ws',
    transports: ['websocket', 'polling'],
    pingTimeout: 60000,
    pingInterval: 25000,
})
export class SocketGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;

    private readonly logger = new Logger(SocketGateway.name);
    private connectedUsers: Map<string, SocketUser> = new Map();
    private readonly USER_ROOM_PREFIX = 'user:';
    private readonly ADMIN_ROOM = 'admin-room';
    private readonly SYSTEM_ROOM = 'system-room';

    constructor(
        private jwtService: JwtService,
        private usersService: UsersService,
        private eventEmitter: EventEmitter2,
    ) { }

    afterInit(server: Server) {
        this.logger.log('WebSocket Gateway initialized');

        // Configurar manejadores de eventos del servidor
        server.on('connection', (socket: Socket) => {
            this.logger.debug(`Socket connected: ${socket.id}`);
        });

        // Escuchar eventos del sistema
        this.setupEventListeners();
    }

    private setupEventListeners(): void {
        // Escuchar eventos de usuarios
        this.eventEmitter.on('user.status.changed', (data) => {
            this.broadcastToUser(data.userId, 'user_status_update', {
                userId: data.userId,
                isOnline: data.isOnline,
                timestamp: data.timestamp,
            });
        });

        // Escuchar eventos de chat
        this.eventEmitter.on('chat.message.processed', (data) => {
            this.broadcastToUser(data.userId, 'chat_message', {
                messageId: data.messageId,
                sessionId: data.sessionId,
                timestamp: data.timestamp,
            });
        });

        this.eventEmitter.on('chat.emergency', (data) => {
            this.broadcastToAdmins('emergency_alert', data);
        });

        // Escuchar eventos de analytics
        this.eventEmitter.on('analytics.realtime.update', (data) => {
            this.broadcastToAdmins('analytics_update', data);
        });

        this.eventEmitter.on('analytics.snapshot.created', (data) => {
            this.broadcastToAdmins('analytics_snapshot', data);
        });

        // Escuchar eventos de notificaciones
        this.eventEmitter.on('notification.in_app', (data) => {
            this.sendNotification(data.userId, data.notification);
        });

        this.eventEmitter.on('notification.metric', (data) => {
            this.broadcastToAdmins('notification_metric', data);
        });

        // Escuchar eventos de contenido
        this.eventEmitter.on('content.interaction', (data) => {
            this.broadcastToAdmins('content_interaction', data);
        });

        this.eventEmitter.on('content.recommended', (data) => {
            this.broadcastToUser(data.userId, 'content_recommendations', {
                recommendations: data.recommendations,
                timestamp: new Date(),
            });
        });
    }

    async handleConnection(client: Socket) {
        try {
            // Extraer token de autenticación
            const token = this.extractToken(client);
            if (!token) {
                this.logger.warn(`Connection rejected: No token provided for socket ${client.id}`);
                client.disconnect();
                return;
            }

            // Verificar token
            const payload = await this.verifyToken(token);
            if (!payload) {
                this.logger.warn(`Connection rejected: Invalid token for socket ${client.id}`);
                client.disconnect();
                return;
            }

            const userId = payload.sub;
            const userRole = payload.role;

            // Registrar usuario conectado
            const socketUser: SocketUser = {
                userId,
                socketId: client.id,
                userRole,
                connectedAt: new Date(),
                lastActivity: new Date(),
            };

            this.connectedUsers.set(client.id, socketUser);

            // Unirse a sala de usuario
            const userRoom = this.getUserRoom(userId);
            await client.join(userRoom);

            // Si es admin, unirse a sala de admins
            if (this.isAdmin(userRole)) {
                await client.join(this.ADMIN_ROOM);
                this.logger.log(`Admin ${userId} connected to admin room`);
            }

            // Unirse a sala del sistema
            await client.join(this.SYSTEM_ROOM);

            // Actualizar estado del usuario
            await this.usersService.setOnlineStatus(userId, true);

            // Notificar conexión
            this.server.to(userRoom).emit('user_connected', {
                userId,
                socketId: client.id,
                timestamp: new Date(),
            });

            // Enviar bienvenida
            client.emit('connection_established', {
                message: 'WebSocket connection established',
                userId,
                timestamp: new Date(),
            });

            this.logger.log(`User ${userId} connected with socket ${client.id}`);

        } catch (error) {
            this.logger.error(`Error handling connection for socket ${client.id}:`, error);
            client.disconnect();
        }
    }

    async handleDisconnect(client: Socket) {
        try {
            const socketUser = this.connectedUsers.get(client.id);
            if (!socketUser) {
                return;
            }

            const { userId, userRole } = socketUser;

            // Remover de usuarios conectados
            this.connectedUsers.delete(client.id);

            // Salir de salas
            const userRoom = this.getUserRoom(userId);
            client.leave(userRoom);

            if (this.isAdmin(userRole)) {
                client.leave(this.ADMIN_ROOM);
            }

            client.leave(this.SYSTEM_ROOM);

            // Actualizar estado del usuario
            await this.usersService.setOnlineStatus(userId, false);

            // Notificar desconexión
            this.server.to(userRoom).emit('user_disconnected', {
                userId,
                socketId: client.id,
                timestamp: new Date(),
            });

            this.logger.log(`User ${userId} disconnected from socket ${client.id}`);

        } catch (error) {
            this.logger.error(`Error handling disconnect for socket ${client.id}:`, error);
        }
    }

    // 🔐 Authentication Helpers
    private extractToken(client: Socket): string | null {
        // Intentar obtener token de query parameters
        const token = client.handshake.auth?.token ||
            client.handshake.query?.token ||
            client.handshake.headers?.authorization?.split(' ')[1];

        return token || null;
    }

    private async verifyToken(token: string): Promise<any> {
        try {
            return await this.jwtService.verifyAsync(token, {
                secret: process.env.JWT_SECRET,
            });
        } catch (error) {
            return null;
        }
    }

    private getUserRoom(userId: string): string {
        return `${this.USER_ROOM_PREFIX}${userId}`;
    }

    private isAdmin(role: string): boolean {
        return role === 'admin' || role === 'super_admin';
    }

    // 📨 Message Handlers
    @UseGuards(WsJwtGuard)
    @SubscribeMessage('ping')
    handlePing(@ConnectedSocket() client: Socket): WebSocketMessage {
        const socketUser = this.connectedUsers.get(client.id);
        if (socketUser) {
            socketUser.lastActivity = new Date();
        }

        return {
            type: 'pong',
            data: { timestamp: Date.now() },
            timestamp: Date.now(),
        };
    }

    @UseGuards(WsJwtGuard)
    @SubscribeMessage('chat_message')
    async handleChatMessage(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: { message: string; sessionId?: string; context?: any }
    ): Promise<WebSocketMessage> {
        const socketUser = this.connectedUsers.get(client.id);
        if (!socketUser) {
            throw new WsException('User not authenticated');
        }

        // Emitir evento para que ChatService procese el mensaje
        this.eventEmitter.emit('chat.message.received', {
            userId: socketUser.userId,
            message: data.message,
            sessionId: data.sessionId,
            context: data.context,
            socketId: client.id,
            timestamp: new Date(),
        });

        return {
            type: 'chat_message_received',
            data: {
                messageId: `temp_${Date.now()}`,
                received: true
            },
            timestamp: Date.now(),
        };
    }

    @UseGuards(WsJwtGuard)
    @SubscribeMessage('typing_indicator')
    handleTypingIndicator(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: { isTyping: boolean; sessionId?: string }
    ): void {
        const socketUser = this.connectedUsers.get(client.id);
        if (!socketUser) return;

        // Notificar a admins que el usuario está escribiendo
        this.broadcastToAdmins('user_typing', {
            userId: socketUser.userId,
            isTyping: data.isTyping,
            sessionId: data.sessionId,
            timestamp: new Date(),
        });
    }

    @UseGuards(WsJwtGuard)
    @SubscribeMessage('notification_read')
    async handleNotificationRead(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: { notificationId: string }
    ): Promise<WebSocketMessage> {
        const socketUser = this.connectedUsers.get(client.id);
        if (!socketUser) {
            throw new WsException('User not authenticated');
        }

        // Emitir evento para que NotificationsService actualice el estado
        this.eventEmitter.emit('notification.read', {
            userId: socketUser.userId,
            notificationId: data.notificationId,
            timestamp: new Date(),
        });

        return {
            type: 'notification_read_ack',
            data: { notificationId: data.notificationId },
            timestamp: Date.now(),
        };
    }

    @UseGuards(WsJwtGuard)
    @SubscribeMessage('content_interaction')
    async handleContentInteraction(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: {
            contentId: string;
            interaction: string;
            metadata?: any;
        }
    ): Promise<WebSocketMessage> {
        const socketUser = this.connectedUsers.get(client.id);
        if (!socketUser) {
            throw new WsException('User not authenticated');
        }

        this.eventEmitter.emit('content.interaction.request', {
            userId: socketUser.userId,
            contentId: data.contentId,
            interaction: data.interaction,
            metadata: data.metadata,
            timestamp: new Date(),
        });

        return {
            type: 'content_interaction_ack',
            data: { contentId: data.contentId, interaction: data.interaction },
            timestamp: Date.now(),
        };
    }

    @UseGuards(WsJwtGuard)
    @SubscribeMessage('request_recommendations')
    async handleRecommendationRequest(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: {
            contentType?: string;
            limit?: number;
        }
    ): Promise<WebSocketMessage> {
        const socketUser = this.connectedUsers.get(client.id);
        if (!socketUser) {
            throw new WsException('User not authenticated');
        }

        this.eventEmitter.emit('recommendations.requested', {
            userId: socketUser.userId,
            contentType: data.contentType,
            limit: data.limit || 10,
            timestamp: new Date(),
        });

        return {
            type: 'recommendations_requested',
            data: { requested: true },
            timestamp: Date.now(),
        };
    }

    @UseGuards(WsJwtGuard)
    @SubscribeMessage('emergency_help')
    async handleEmergencyHelp(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: {
            message: string;
            location?: any;
            priority: 'high' | 'urgent';
        }
    ): Promise<WebSocketMessage> {
        const socketUser = this.connectedUsers.get(client.id);
        if (!socketUser) {
            throw new WsException('User not authenticated');
        }

        // Emitir alerta de emergencia inmediata
        this.eventEmitter.emit('user.emergency', {
            userId: socketUser.userId,
            message: data.message,
            location: data.location,
            priority: data.priority,
            socketId: client.id,
            timestamp: new Date(),
        });

        // Notificar a todos los admins
        this.broadcastToAdmins('user_emergency', {
            userId: socketUser.userId,
            message: data.message,
            priority: data.priority,
            timestamp: new Date(),
        });

        return {
            type: 'emergency_received',
            data: {
                message: 'Help is on the way. Please stay safe.',
                timestamp: new Date(),
            },
            timestamp: Date.now(),
        };
    }

    @UseGuards(WsJwtGuard)
    @SubscribeMessage('join_room')
    async handleJoinRoom(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: { room: string }
    ): Promise<WebSocketMessage> {
        const socketUser = this.connectedUsers.get(client.id);
        if (!socketUser) {
            throw new WsException('User not authenticated');
        }

        // Validar sala (solo salas permitidas)
        if (!this.isValidRoom(data.room, socketUser.userRole)) {
            throw new WsException('Invalid room');
        }

        await client.join(data.room);

        // Actualizar usuario
        socketUser.room = data.room;
        this.connectedUsers.set(client.id, socketUser);

        this.logger.log(`User ${socketUser.userId} joined room ${data.room}`);

        return {
            type: 'room_joined',
            data: { room: data.room },
            timestamp: Date.now(),
        };
    }

    @UseGuards(WsJwtGuard)
    @SubscribeMessage('leave_room')
    async handleLeaveRoom(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: { room: string }
    ): Promise<WebSocketMessage> {
        const socketUser = this.connectedUsers.get(client.id);
        if (!socketUser) {
            throw new WsException('User not authenticated');
        }

        await client.leave(data.room);

        // Actualizar usuario
        if (socketUser.room === data.room) {
            socketUser.room = undefined;
            this.connectedUsers.set(client.id, socketUser);
        }

        this.logger.log(`User ${socketUser.userId} left room ${data.room}`);

        return {
            type: 'room_left',
            data: { room: data.room },
            timestamp: Date.now(),
        };
    }

    @UseGuards(WsJwtGuard)
    @SubscribeMessage('get_online_users')
    async handleGetOnlineUsers(@ConnectedSocket() client: Socket): Promise<WebSocketMessage> {
        const socketUser = this.connectedUsers.get(client.id);
        if (!socketUser) {
            throw new WsException('User not authenticated');
        }

        // Solo admins pueden ver todos los usuarios online
        if (!this.isAdmin(socketUser.userRole)) {
            throw new WsException('Unauthorized');
        }

        const onlineUsers = Array.from(this.connectedUsers.values()).map(user => ({
            userId: user.userId,
            connectedAt: user.connectedAt,
            lastActivity: user.lastActivity,
            socketId: user.socketId,
        }));

        return {
            type: 'online_users',
            data: { users: onlineUsers, count: onlineUsers.length },
            timestamp: Date.now(),
        };
    }

    // 📤 Broadcasting Methods
    broadcastToUser(userId: string, event: string, data: any): void {
        const userRoom = this.getUserRoom(userId);
        this.server.to(userRoom).emit(event, {
            ...data,
            timestamp: new Date(),
        });
    }

    broadcastToAdmins(event: string, data: any): void {
        this.server.to(this.ADMIN_ROOM).emit(event, {
            ...data,
            timestamp: new Date(),
        });
    }

    broadcastToRoom(room: string, event: string, data: any): void {
        if (this.isValidRoom(room, 'admin')) { // Solo salas validadas
            this.server.to(room).emit(event, {
                ...data,
                timestamp: new Date(),
            });
        }
    }

    broadcastToAll(event: string, data: any): void {
        this.server.emit(event, {
            ...data,
            timestamp: new Date(),
        });
    }

    // 🔧 Utility Methods
    private isValidRoom(room: string, userRole: string): boolean {
        // Sala de sistema siempre válida
        if (room === this.SYSTEM_ROOM) return true;

        // Sala de usuario válida si el usuario es el dueño
        if (room.startsWith(this.USER_ROOM_PREFIX)) {
            const roomUserId = room.replace(this.USER_ROOM_PREFIX, '');
            return roomUserId === userRole || this.isAdmin(userRole);
        }

        // Sala de admin solo para admins
        if (room === this.ADMIN_ROOM) {
            return this.isAdmin(userRole);
        }

        // Otras salas personalizadas (para futuras extensiones)
        const allowedRooms = ['support', 'therapy', 'group_support'];
        return allowedRooms.includes(room);
    }

    sendNotification(userId: string, notification: any): void {
        this.broadcastToUser(userId, 'notification', {
            ...notification,
            deliveredAt: new Date(),
        });
    }

    sendSystemAlert(message: string, priority: 'low' | 'medium' | 'high' = 'medium'): void {
        this.broadcastToAll('system_alert', {
            message,
            priority,
            timestamp: new Date(),
        });
    }

    // 📊 Connection Management
    getConnectedUsersCount(): number {
        return this.connectedUsers.size;
    }

    getConnectedAdminsCount(): number {
        return Array.from(this.connectedUsers.values()).filter(user =>
            this.isAdmin(user.userRole)
        ).length;
    }

    getUserSocketIds(userId: string): string[] {
        return Array.from(this.connectedUsers.values())
            .filter(user => user.userId === userId)
            .map(user => user.socketId);
    }

    async disconnectUser(userId: string): Promise<boolean> {
        const socketIds = this.getUserSocketIds(userId);

        for (const socketId of socketIds) {
            const socket = this.server.sockets.sockets.get(socketId);
            if (socket) {
                socket.disconnect();
            }
        }

        return socketIds.length > 0;
    }

    // 🕐 Activity Monitoring
    @SubscribeMessage('activity_update')
    handleActivityUpdate(@ConnectedSocket() client: Socket): void {
        const socketUser = this.connectedUsers.get(client.id);
        if (socketUser) {
            socketUser.lastActivity = new Date();
            this.connectedUsers.set(client.id, socketUser);
        }
    }

    getInactiveUsers(timeoutMinutes: number = 5): SocketUser[] {
        const now = new Date();
        const timeoutMs = timeoutMinutes * 60 * 1000;

        return Array.from(this.connectedUsers.values()).filter(user => {
            const inactiveTime = now.getTime() - user.lastActivity.getTime();
            return inactiveTime > timeoutMs;
        });
    }

    // 🚨 Emergency Features
    async broadcastEmergencyAlert(data: {
        type: string;
        message: string;
        affectedUsers?: string[];
        priority: 'high' | 'urgent';
    }): Promise<void> {
        const alertData = {
            type: data.type,
            message: data.message,
            priority: data.priority,
            timestamp: new Date(),
            actionRequired: true,
        };

        if (data.affectedUsers && data.affectedUsers.length > 0) {
            // Alertar solo a usuarios afectados
            for (const userId of data.affectedUsers) {
                this.broadcastToUser(userId, 'emergency_alert', alertData);
            }
        } else {
            // Alertar a todos
            this.broadcastToAll('emergency_alert', alertData);
        }

        // Siempre notificar a admins
        this.broadcastToAdmins('emergency_broadcast', {
            ...alertData,
            affectedCount: data.affectedUsers?.length || 'all',
        });
    }

    // 📈 Real-time Metrics
    getRealtimeMetrics(): {
        totalConnections: number;
        adminConnections: number;
        userConnections: number;
        rooms: { [room: string]: number };
        uptime: number;
        timestamp: Date;
    } {
        const rooms: { [room: string]: number } = {};

        // Contar conexiones por sala
        this.server.sockets.adapter.rooms.forEach((sockets, room) => {
            rooms[room] = sockets.size;
        });

        const adminCount = Array.from(this.connectedUsers.values()).filter(user =>
            this.isAdmin(user.userRole)
        ).length;

        const userCount = this.connectedUsers.size - adminCount;

        return {
            totalConnections: this.connectedUsers.size,
            adminConnections: adminCount,
            userConnections: userCount,
            rooms,
            uptime: process.uptime(),
            timestamp: new Date(),
        };
    }

    // 🔄 Health Check
    async healthCheck(): Promise<{
        status: string;
        connections: number;
        rooms: number;
        uptime: number;
        memoryUsage: any;
        lastPing: Date;
        timestamp: Date;
    }> {
        try {
            // Verificar que el servidor esté respondiendo
            const pingTime = Date.now();

            return {
                status: 'healthy',
                connections: this.connectedUsers.size,
                rooms: this.server.sockets.adapter.rooms.size,
                uptime: process.uptime(),
                memoryUsage: process.memoryUsage(),
                lastPing: new Date(pingTime),
                timestamp: new Date(),
            };
        } catch (error) {
            return {
                status: 'unhealthy',
                connections: 0,
                rooms: 0,
                uptime: 0,
                memoryUsage: {},
                lastPing: new Date(),
                timestamp: new Date(),
            };
        }
    }

    // 🎪 Testing & Debugging
    @UseGuards(WsJwtGuard)
    @SubscribeMessage('debug_info')
    handleDebugInfo(@ConnectedSocket() client: Socket): WebSocketMessage {
        const socketUser = this.connectedUsers.get(client.id);

        return {
            type: 'debug_info',
            data: {
                socketId: client.id,
                user: socketUser,
                connectedUsers: this.connectedUsers.size,
                rooms: Array.from(this.server.sockets.adapter.rooms.keys()),
                timestamp: Date.now(),
            },
            timestamp: Date.now(),
        };
    }

    @SubscribeMessage('echo')
    handleEcho(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: any
    ): WebSocketMessage {
        return {
            type: 'echo',
            data,
            timestamp: Date.now(),
            messageId: `echo_${Date.now()}`,
        };
    }
}