"use client";

import { useState, useEffect, useCallback } from 'react';
import NeuralNetworkGraph from '@/components/dashboard/NeuralNetworkGraph';
import LiveMetricsPanel from '@/components/dashboard/LiveMetricsPanel';
import UserActivityFeed from '@/components/dashboard/UserActivityFeed';
import SystemAlerts from '@/components/dashboard/SystemAlerts';
import QuickActions from '@/components/dashboard/QuickActions';
import AnalyticsOverview from '@/components/dashboard/AnalyticsOverview';
import { useWebSocket } from '@/hooks/useWebSocket';
import { useAuth } from '@/hooks/useAuth';
import { Loader2 } from 'lucide-react';

// Tipos para mejor type safety
interface DashboardData {
    emotionalState?: {
        high: number;
        medium: number;
        low: number;
    };
    conversions?: {
        trialToBasic: number;
        basicToPremium: number;
    };
    retention?: {
        thirtyDays: number;
    };
    analytics?: any;
    recentActivities?: any[];
}

interface SystemMetrics {
    onlineUsers?: number;
    totalChats?: number;
    [key: string]: any;
}

interface User {
    id: string;
    [key: string]: any;
}

interface Alert {
    id: string;
    [key: string]: any;
}

export default function AdminDashboard() {
    const { user, isLoading: authLoading } = useAuth();
    const { isConnected, sendMessage, lastMessage } = useWebSocket();
    const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
    const [activeUsers, setActiveUsers] = useState<User[]>([]);
    const [systemMetrics, setSystemMetrics] = useState<SystemMetrics | null>(null);
    const [recentAlerts, setRecentAlerts] = useState<Alert[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Cargar datos iniciales
    useEffect(() => {
        if (!isConnected || !user) return;

        const loadInitialData = async () => {
            try {
                setIsLoading(true);

                // Solicitar datos iniciales
                sendMessage('admin_init', {
                    userId: user.id,
                    type: 'admin',
                    timestamp: Date.now(),
                });

                // Suscribirse a actualizaciones
                sendMessage('subscribe', {
                    channels: ['user_updates', 'system_metrics', 'alerts'],
                    userId: user.id,
                });
            } catch (error) {
                console.error('Error loading dashboard data:', error);
            } finally {
                setIsLoading(false);
            }
        };

        loadInitialData();
    }, [isConnected, user, sendMessage]);

    // Procesar mensajes WebSocket
    useEffect(() => {
        if (!lastMessage?.data) return;

        try {
            const message = JSON.parse(lastMessage.data);

            switch (message.type) {
                case 'dashboard_data':
                    setDashboardData(message.data);
                    break;

                case 'user_update':
                    setActiveUsers(prev => updateUserList(prev, message.data));
                    break;

                case 'system_metrics':
                    setSystemMetrics(prev => ({ ...prev, ...message.data }));
                    break;

                case 'alert':
                    if (message.data?.id) {
                        setRecentAlerts(prev => {
                            const newAlerts = [message.data, ...prev];
                            // Mantener solo las últimas 10 alertas
                            return newAlerts.slice(0, 10);
                        });
                    }
                    break;

                case 'user_activity':
                    // Actualizar feed de actividad
                    setDashboardData(prev => ({
                        ...prev,
                        recentActivities: [message.data, ...(prev?.recentActivities || []).slice(0, 19)],
                    }));
                    break;

                case 'error':
                    console.error('WebSocket error:', message.data);
                    break;
            }
        } catch (error) {
            console.error('Error parsing WebSocket message:', error);
        }
    }, [lastMessage]);

    // Actualizar lista de usuarios con useCallback
    const updateUserList = useCallback((current: User[], update: any): User[] => {
        if (!update?.userId) return current;

        const index = current.findIndex(u => u.id === update.userId);

        if (index !== -1) {
            const updated = [...current];
            updated[index] = { ...updated[index], ...update };
            return updated;
        }

        // Limitar a 50 usuarios activos
        return [update, ...current].slice(0, 50);
    }, []);

    // Manejar acciones rápidas
    const handleQuickAction = useCallback((action: string, data?: any) => {
        if (!isConnected) {
            console.warn('WebSocket not connected');
            return;
        }

        switch (action) {
            case 'refresh':
                sendMessage('get_dashboard_data', { timestamp: Date.now() });
                break;

            case 'broadcast_message':
                if (!data?.message) {
                    console.warn('No message provided for broadcast');
                    return;
                }
                sendMessage('admin_broadcast', {
                    message: data.message,
                    target: data.target || 'all',
                    timestamp: Date.now(),
                });
                break;

            case 'system_check':
                sendMessage('system_diagnostic', { timestamp: Date.now() });
                break;

            case 'export_data':
                exportDashboardData();
                break;

            default:
                console.warn(`Unknown action: ${action}`);
        }
    }, [isConnected, sendMessage]);

    // Exportar datos
    const exportDashboardData = useCallback(() => {
        const data = {
            dashboardData,
            activeUsers,
            systemMetrics,
            recentAlerts,
            exportedAt: new Date().toISOString(),
            version: '1.0',
        };

        try {
            const blob = new Blob([JSON.stringify(data, null, 2)], {
                type: 'application/json',
            });

            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `emocare-dashboard-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error exporting data:', error);
        }
    }, [dashboardData, activeUsers, systemMetrics, recentAlerts]);

    // Efecto para limpieza de suscripciones
    useEffect(() => {
        return () => {
            if (isConnected && user) {
                sendMessage('unsubscribe', {
                    channels: ['user_updates', 'system_metrics', 'alerts'],
                    userId: user.id,
                });
            }
        };
    }, [isConnected, user, sendMessage]);

    if (authLoading || isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-screen space-y-4">
                <Loader2 className="h-12 w-12 animate-spin text-cyan-500" />
                <p className="text-gray-400">Cargando panel de administración...</p>
            </div>
        );
    }

    // Verificar permisos de administrador
    if (user && user.role !== 'admin') {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-red-400 mb-2">Acceso Denegado</h1>
                    <p className="text-gray-400">No tienes permisos para acceder al panel de administración.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 p-4">
            {/* Header del Dashboard */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-cyan-300">
                        Neural Command Center
                    </h1>
                    <p className="text-gray-400 text-sm">
                        Sistema de monitoreo en tiempo real • {isConnected ? '🟢 CONECTADO' : '🔴 DESCONECTADO'}
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <div className="px-3 py-1 bg-cyan-900/30 border border-cyan-500/50 rounded-full">
                        <span className="text-cyan-300 text-sm">
                            {activeUsers.length} usuarios activos
                        </span>
                    </div>

                    <div className="px-3 py-1 bg-purple-900/30 border border-purple-500/50 rounded-full">
                        <span className="text-purple-300 text-sm">
                            {systemMetrics?.onlineUsers || 0} online
                        </span>
                    </div>
                </div>
            </div>

            {/* Grid Principal */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Columna 1: Grafo Neural y Métricas */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Grafo Neural Interactivo */}
                    <div className="bg-gray-900/50 backdrop-blur-sm border border-cyan-500/20 rounded-xl p-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                            <h2 className="text-xl font-semibold text-cyan-200">
                                Red Neural de Usuarios
                            </h2>
                            <div className="flex gap-2">
                                <button className="px-3 py-1 bg-cyan-700/50 hover:bg-cyan-600/50 rounded text-sm transition">
                                    Auto-Organizar
                                </button>
                                <button className="px-3 py-1 bg-gray-800 hover:bg-gray-700 rounded text-sm transition">
                                    Filtros
                                </button>
                            </div>
                        </div>

                        <NeuralNetworkGraph
                            users={activeUsers}
                            onNodeClick={(user) => console.log('Node clicked:', user)}
                            onNodeDrag={(user, position) => console.log('Node dragged:', user, position)}
                        />
                    </div>

                    {/* Métricas en Tiempo Real */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <LiveMetricsPanel metrics={systemMetrics} />
                        <UserActivityFeed activities={dashboardData?.recentActivities} />
                    </div>
                </div>

                {/* Columna 2: Panel de Control */}
                <div className="space-y-6">
                    <SystemAlerts alerts={recentAlerts} />
                    <QuickActions onAction={handleQuickAction} />
                    <AnalyticsOverview data={dashboardData?.analytics} />
                </div>
            </div>

            {/* Sección Inferior: Estadísticas Detalladas */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
                {/* Tarjeta 1: Estado Emocional Global */}
                <div className="bg-gray-900/30 border border-cyan-500/10 rounded-xl p-5">
                    <h3 className="text-lg font-semibold text-cyan-200 mb-4">
                        Estado Emocional Global
                    </h3>

                    <div className="space-y-4">
                        {['high', 'medium', 'low'].map((level) => {
                            const value = dashboardData?.emotionalState?.[level as keyof DashboardData['emotionalState']] || 0;
                            const colors = {
                                high: { text: 'text-green-400', bg: 'bg-green-500', label: 'Alto (70-100)' },
                                medium: { text: 'text-yellow-400', bg: 'bg-yellow-500', label: 'Medio (40-69)' },
                                low: { text: 'text-red-400', bg: 'bg-red-500', label: 'Bajo (0-39)' },
                            };

                            return (
                                <div key={level}>
                                    <div className="flex justify-between mb-1">
                                        <span className="text-gray-400">{colors[level as keyof typeof colors].label}</span>
                                        <span className={colors[level as keyof typeof colors].text}>
                                            {value}%
                                        </span>
                                    </div>
                                    <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full ${colors[level as keyof typeof colors].bg} rounded-full transition-all duration-300`}
                                            style={{ width: `${value}%` }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Tarjeta 2: Actividad por Hora */}
                <div className="bg-gray-900/30 border border-purple-500/10 rounded-xl p-5">
                    <h3 className="text-lg font-semibold text-purple-200 mb-4">
                        Actividad por Hora
                    </h3>

                    <div className="h-48">
                        <div className="flex items-end h-32 space-x-1 mt-4">
                            {Array.from({ length: 12 }, (_, i) => {
                                const hour = i * 2;
                                // Datos de ejemplo - en producción esto vendría del backend
                                const activity = Math.floor(Math.random() * 100);

                                return (
                                    <div key={hour} className="flex-1 flex flex-col items-center">
                                        <div
                                            className="w-full bg-gradient-to-t from-purple-600 to-purple-400 rounded-t transition-all hover:opacity-80 cursor-help"
                                            style={{ height: `${activity}%` }}
                                            title={`${hour}:00 - ${activity} usuarios`}
                                        />
                                        <span className="text-xs text-gray-500 mt-1">
                                            {hour.toString().padStart(2, '0')}:00
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Tarjeta 3: Conversiones */}
                <div className="bg-gray-900/30 border border-green-500/10 rounded-xl p-5">
                    <h3 className="text-lg font-semibold text-green-200 mb-4">
                        Conversiones
                    </h3>

                    <div className="space-y-4">
                        {[
                            { key: 'trialToBasic', label: 'Trial → Basic', color: 'green', emoji: '📈' },
                            { key: 'basicToPremium', label: 'Basic → Premium', color: 'blue', emoji: '💎' },
                            { key: 'thirtyDays', label: 'Retención 30d', color: 'purple', emoji: '🎯' },
                        ].map((item) => {
                            const value = item.key === 'thirtyDays'
                                ? dashboardData?.retention?.thirtyDays || 0
                                : dashboardData?.conversions?.[item.key as keyof DashboardData['conversions']] || 0;

                            return (
                                <div
                                    key={item.key}
                                    className={`flex items-center justify-between p-3 bg-${item.color}-900/20 rounded-lg`}
                                >
                                    <div>
                                        <p className="text-sm text-gray-400">{item.label}</p>
                                        <p className={`text-2xl font-bold text-${item.color}-400`}>
                                            {value}%
                                        </p>
                                    </div>
                                    <div className={`text-${item.color}-500`}>{item.emoji}</div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Consola de Comandos */}
            <div className="mt-6 bg-black/50 border border-cyan-500/30 rounded-xl overflow-hidden">
                <div className="px-4 py-2 bg-cyan-900/20 border-b border-cyan-500/30">
                    <h3 className="text-sm font-mono text-cyan-300">
            CONSOLE [ADMIN] >_
                    </h3>
                </div>

                <div className="p-4 font-mono text-sm">
                    <div className="text-green-400">
                        [SYSTEM] Dashboard cargado • {new Date().toLocaleTimeString()}
                    </div>
                    <div className="text-cyan-400">
                        [WEBSOCKET] {isConnected ? 'Conexión estable con servidor' : 'Reconectando...'}
                    </div>
                    <div className="text-yellow-400">
                        [STATS] {activeUsers.length} usuarios • {systemMetrics?.totalChats || 0} chats hoy
                    </div>

                    <div className="mt-2 flex items-center">
                        <span className="text-cyan-300 mr-2">admin@emocare:~$</span>
                        <input
                            type="text"
                            className="flex-1 bg-transparent border-none outline-none text-green-400 placeholder-gray-500"
                            placeholder="Escribe un comando..."
                            disabled={!isConnected}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    const command = e.currentTarget.value.trim();
                                    e.currentTarget.value = '';

                                    if (command && isConnected) {
                                        sendMessage('admin_command', {
                                            command,
                                            timestamp: Date.now(),
                                        });
                                    }
                                }
                            }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}