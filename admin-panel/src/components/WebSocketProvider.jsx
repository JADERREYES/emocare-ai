'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

interface WebSocketContextType {
    socket: Socket | null;
    isConnected: boolean;
    liveStats: any;
}

const WebSocketContext = createContext<WebSocketContextType>({
    socket: null,
    isConnected: false,
    liveStats: null,
});

export const useWebSocket = () => useContext(WebSocketContext);

export function WebSocketProvider({ children }: { children: React.ReactNode }) {
    const [socket, setSocket] = useState<Socket | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const [liveStats, setLiveStats] = useState<any>(null);

    useEffect(() => {
        const socketInstance = io(process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3000', {
            transports: ['websocket', 'polling'],
            withCredentials: true,
        });

        socketInstance.on('connect', () => {
            console.log('WebSocket connected');
            setIsConnected(true);

            // Conectar como admin
            socketInstance.emit('admin_connect');

            // Solicitar estadísticas iniciales
            socketInstance.emit('get_live_stats');
        });

        socketInstance.on('disconnect', () => {
            console.log('WebSocket disconnected');
            setIsConnected(false);
        });

        socketInstance.on('live_stats', (data) => {
            setLiveStats(data);
        });

        socketInstance.on('user_created', (data) => {
            console.log('Nuevo usuario creado:', data);
            // Aquí podrías actualizar la UI en tiempo real
        });

        socketInstance.on('user_updated', (data) => {
            console.log('Usuario actualizado:', data);
        });

        socketInstance.on('user_banned', (data) => {
            console.log('Usuario baneado:', data);
        });

        socketInstance.on('payment_received', (data) => {
            console.log('Pago recibido:', data);
        });

        setSocket(socketInstance);

        return () => {
            socketInstance.disconnect();
        };
    }, []);

    return (
        <WebSocketContext.Provider value={{ socket, isConnected, liveStats }}>
            {children}
        </WebSocketContext.Provider>
    );
}