// emocare-mobile/src/hooks/useWebSocket.js
import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from './useAuth';
import { Alert, AppState } from 'react-native';

export const useWebSocket = () => {
    const { user } = useAuth();
    const [isConnected, setIsConnected] = useState(false);
    const [lastMessage, setLastMessage] = useState(null);
    const [reconnectAttempts, setReconnectAttempts] = useState(0);

    const ws = useRef(null);
    const reconnectTimeout = useRef(null);
    const pingInterval = useRef(null);

    const connect = useCallback(() => {
        if (!user || ws.current?.readyState === WebSocket.OPEN) return;

        // Limpiar intentos previos
        if (reconnectTimeout.current) {
            clearTimeout(reconnectTimeout.current);
            reconnectTimeout.current = null;
        }

        const backendUrl = 'ws://your-backend-url.com'; // Cambiar en producción
        const socket = new WebSocket(`${backendUrl}/live?userId=${user.id}&type=mobile`);

        socket.onopen = () => {
            console.log('✅ WebSocket conectado (mobile)');
            setIsConnected(true);
            setReconnectAttempts(0);

            // Enviar autenticación
            socket.send(JSON.stringify({
                type: 'mobile_auth',
                data: {
                    userId: user.id,
                    token: user.token,
                    deviceId: 'mobile-device',
                },
            }));

            // Iniciar ping
            pingInterval.current = setInterval(() => {
                if (socket.readyState === WebSocket.OPEN) {
                    socket.send(JSON.stringify({ type: 'ping' }));
                }
            }, 30000);
        };

        socket.onmessage = (event) => {
            try {
                const message = JSON.parse(event.data);
                setLastMessage(message);

                // Manejar mensajes específicos
                handleIncomingMessage(message);
            } catch (error) {
                console.error('Error parsing message:', error);
            }
        };

        socket.onerror = (error) => {
            console.error('❌ WebSocket error:', error);
        };

        socket.onclose = (event) => {
            console.log('⚠️ WebSocket cerrado:', event.code, event.reason);
            setIsConnected(false);

            // Limpiar ping
            if (pingInterval.current) {
                clearInterval(pingInterval.current);
                pingInterval.current = null;
            }

            // Reconexión automática
            if (reconnectAttempts < 5) {
                const delay = Math.min(1000 * Math.pow(2, reconnectAttempts), 30000);

                reconnectTimeout.current = setTimeout(() => {
                    setReconnectAttempts(prev => prev + 1);
                    connect();
                }, delay);
            } else {
                // Notificar al usuario
                Alert.alert(
                    'Conexión perdida',
                    'No se puede conectar al servidor. Verifica tu conexión a internet.',
                    [{ text: 'Reintentar', onPress: connect }]
                );
            }
        };

        ws.current = socket;
    }, [user, reconnectAttempts]);

    const disconnect = useCallback(() => {
        if (ws.current) {
            ws.current.close(1000, 'User disconnected');
            ws.current = null;
        }

        if (reconnectTimeout.current) {
            clearTimeout(reconnectTimeout.current);
            reconnectTimeout.current = null;
        }

        if (pingInterval.current) {
            clearInterval(pingInterval.current);
            pingInterval.current = null;
        }

        setIsConnected(false);
    }, []);

    const sendMessage = useCallback((type, data) => {
        if (ws.current?.readyState === WebSocket.OPEN) {
            const message = JSON.stringify({
                type,
                data: {
                    ...data,
                    timestamp: new Date().toISOString(),
                    device: 'mobile',
                },
            });

            ws.current.send(message);
            return true;
        }

        console.warn('WebSocket no conectado, mensaje no enviado');
        return false;
    }, []);

    const handleIncomingMessage = useCallback((message) => {
        switch (message.type) {
            case 'notification':
                // Mostrar notificación push nativa
                showLocalNotification(message.data);
                break;

            case 'wellness_alert':
                // Alerta de wellness crítico
                if (message.data.priority === 'critical') {
                    Alert.alert(
                        '🚨 Alerta de Bienestar',
                        message.data.message,
                        [
                            { text: 'Ignorar', style: 'cancel' },
                            {
                                text: 'Hablar con EmoCare', onPress: () => {
                                    // Navegar a chat
                                }
                            },
                        ]
                    );
                }
                break;

            case 'ai_response':
                // Respuesta del chatbot
                // El componente principal la maneja
                break;

            case 'session_expired':
                // Sesión expirada
                Alert.alert(
                    'Sesión expirada',
                    'Tu sesión ha expirado. Por favor inicia sesión nuevamente.',
                    [{ text: 'OK' }]
                );
                // Lógica para cerrar sesión
                break;
        }
    }, []);

    // Reconectar cuando la app vuelve al foreground
    useEffect(() => {
        const handleAppStateChange = (nextAppState) => {
            if (nextAppState === 'active' && !isConnected && user) {
                connect();
            }
        };

        AppState.addEventListener('change', handleAppStateChange);

        return () => {
            AppState.removeEventListener('change', handleAppStateChange);
        };
    }, [isConnected, user, connect]);

    // Conectar al montar
    useEffect(() => {
        if (user) {
            connect();
        }

        return () => {
            disconnect();
        };
    }, [user, connect, disconnect]);

    return {
        isConnected,
        lastMessage,
        sendMessage,
        disconnect,
        connect,
    };
};

// Función para mostrar notificaciones locales
const showLocalNotification = (notification) => {
    // En una implementación real, usarías expo-notifications
    Alert.alert(
        notification.title || 'EmoCare',
        notification.message,
        notification.actions || [{ text: 'OK' }]
    );
};

export default useWebSocket;