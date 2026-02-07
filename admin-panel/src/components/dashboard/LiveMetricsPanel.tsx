// admin-panel/src/components/dashboard/LiveMetricsPanel.tsx
"use client";

import { useState, useEffect } from 'react';
import {
    Activity,
    Users,
    MessageSquare,
    TrendingUp,
    Cpu,
    Shield,
    Zap,
    Brain
} from 'lucide-react';

interface LiveMetricsPanelProps {
    metrics: any;
}

const LiveMetricsPanel = ({ metrics }: LiveMetricsPanelProps) => {
    const [currentTime, setCurrentTime] = useState(new Date());
    const [animatedValues, setAnimatedValues] = useState<any>({});

    // Actualizar hora cada segundo
    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    // Animar valores cuando cambian
    useEffect(() => {
        if (!metrics) return;

        const updates: any = {};

        Object.keys(metrics).forEach(key => {
            if (typeof metrics[key] === 'number') {
                const current = animatedValues[key] || 0;
                const target = metrics[key];

                // Animación suave
                if (Math.abs(current - target) > 1) {
                    updates[key] = current + (target - current) * 0.1;
                } else {
                    updates[key] = target;
                }
            }
        });

        if (Object.keys(updates).length > 0) {
            setAnimatedValues(prev => ({ ...prev, ...updates }));
            const calculateTrend = (prev: number, current: number) => {
            }
        }, [metrics, animatedValues]);

    // Métricas por defecto
    const defaultMetrics = {
        onlineUsers: 0,
        activeSessions: 0,
        messagesPerMinute: 0,
        avgResponseTime: 0,
        systemLoad: 0,
        errorRate: 0,
        wellnessAvg: 0,
        aiProcessing: 0,
    };

    const data = { ...defaultMetrics, ...metrics, ...animatedValues };

    // Tarjetas de métricas
    const metricCards = [
        {
            title: 'Usuarios Online',
            value: Math.round(data.onlineUsers),
            icon: Users,
            color: 'text-cyan-400',
            bgColor: 'bg-cyan-900/20',
            borderColor: 'border-cyan-500/30',
            trend: '+12%',
            description: 'Activos ahora',
        },
        {
            title: 'Sesiones Activas',
            value: Math.round(data.activeSessions),
            icon: Activity,
            color: 'text-green-400',
            bgColor: 'bg-green-900/20',
            borderColor: 'border-green-500/30',
            trend: '+8%',
            description: 'En progreso',
        },
        {
            title: 'Mensajes/min',
            value: data.messagesPerMinute.toFixed(1),
            icon: MessageSquare,
            color: 'text-purple-400',
            bgColor: 'bg-purple-900/20',
            borderColor: 'border-purple-500/30',
            trend: '+15%',
            description: 'Velocidad chat',
        },
        {
            title: 'Respuesta Avg',
            value: data.avgResponseTime.toFixed(0),
            icon: TrendingUp,
            color: 'text-yellow-400',
            bgColor: 'bg-yellow-900/20',
            borderColor: 'border-yellow-500/30',
            trend: '-5%',
            description: 'ms por respuesta',
            suffix: 'ms',
        },
        {
            title: 'Carga Sistema',
            value: data.systemLoad.toFixed(1),
            icon: Cpu,
            color: 'text-orange-400',
            bgColor: 'bg-orange-900/20',
            borderColor: 'border-orange-500/30',
            trend: 'stable',
            description: 'Uso de recursos',
            suffix: '%',
        },
        {
            title: 'Tasa Error',
            value: data.errorRate.toFixed(2),
            icon: Shield,
            color: 'text-red-400',
            bgColor: 'bg-red-900/20',
            borderColor: 'border-red-500/30',
            trend: '-0.3%',
            description: 'Errores/1000req',
            suffix: '%',
        },
        {
            title: 'Wellness Avg',
            value: data.wellnessAvg.toFixed(1),
            icon: Brain,
            color: 'text-blue-400',
            bgColor: 'bg-blue-900/20',
            borderColor: 'border-blue-500/30',
            trend: '+2.5',
            description: 'Puntuación media',
            suffix: '/100',
        },
        {
            title: 'IA Procesando',
            value: Math.round(data.aiProcessing),
            icon: Zap,
            color: 'text-pink-400',
            bgColor: 'bg-pink-900/20',
            borderColor: 'border-pink-500/30',
            trend: '+18%',
            description: 'Req concurrentes',
        },
    ];

    return (
        <div className="bg-gray-900/50 backdrop-blur-sm border border-cyan-500/20 rounded-xl p-5">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-xl font-semibold text-cyan-200">
                        Métricas en Tiempo Real
                    </h2>
                    <p className="text-sm text-gray-400">
                        Actualizado: {currentTime.toLocaleTimeString('es-ES', {
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit'
                        })}
                    </p>
                </div>

                <div className="flex items-center space-x-2">
                    <div className="flex items-center">
                        <div className="w-2 h-2 rounded-full bg-green-500 mr-2 animate-pulse"></div>
                        <span className="text-xs text-gray-400">Normal</span>
                    </div>
                    <div className="w-px h-4 bg-gray-700"></div>
                    <div className="text-xs text-gray-400">
                        Latencia: <span className="text-green-400">42ms</span>
                    </div>
                </div>
            </div>

            {/* Grid de Métricas */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {metricCards.map((card, index) => {
                    const Icon = card.icon;

                    return (
                        <div
                            key={index}
                            className={`${card.bgColor} border ${card.borderColor} rounded-lg p-4 transition-all hover:scale-[1.02] hover:border-opacity-50`}
                        >
                            <div className="flex items-center justify-between mb-3">
                                <Icon className={`w-5 h-5 ${card.color}`} />
                                <span className={`text-xs px-2 py-1 rounded-full ${card.trend.startsWith('+') ? 'bg-green-900/30 text-green-400' : card.trend.startsWith('-') ? 'bg-red-900/30 text-red-400' : 'bg-gray-700 text-gray-400'}`}>
                                    {card.trend}
                                </span>
                            </div>

                            <div className="mb-1">
                                <div className="text-2xl font-bold text-white">
                                    {card.value}
                                    {card.suffix && <span className="text-lg">{card.suffix}</span>}
                                </div>
                                <div className="text-sm font-medium text-gray-300">
                                    {card.title}
                                </div>
                            </div>

                            <div className="text-xs text-gray-400">
                                {card.description}
                            </div>

                            {/* Barra de progreso (opcional) */}
                            {card.suffix === '%' && (
                                <div className="mt-3">
                                    <div className="h-1 bg-gray-800 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full ${card.color.replace('text-', 'bg-')} rounded-full transition-all duration-500`}
                                            style={{ width: `${card.value}%` }}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Gráfico de línea en tiempo real */}
            <div className="mt-6">
                <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-gray-300">
                        Actividad por Minuto (Últimos 10min)
                    </h3>
                    <div className="text-xs text-gray-500">
                        Pico: {Math.max(...(metrics?.activityHistory || [0]))} req/min
                    </div>
                </div>

                <div className="h-32 relative">
                    <div className="absolute inset-0 bg-gradient-to-t from-cyan-900/10 to-transparent rounded" />

                    <svg width="100%" height="100%" className="rounded">
                        {/* Eje Y */}
                        <line
                            x1="0" y1="0" x2="0" y2="100%"
                            stroke="#374151" strokeWidth="1"
                        />

                        {/* Línea de actividad */}
                        <polyline
                            fill="none"
                            stroke="#00ff41"
                            strokeWidth="2"
                            strokeOpacity="0.8"
                            points={generateActivityPoints(metrics?.activityHistory || generateMockActivity())}
                        />

                        {/* Puntos de datos */}
                        {generateDataPoints(metrics?.activityHistory || generateMockActivity()).map((point, i) => (
                            <circle
                                key={i}
                                cx={point.x}
                                cy={point.y}
                                r="3"
                                fill="#00ff41"
                                className="cursor-pointer"
                                onMouseEnter={(e) => {
                                    const tooltip = e.currentTarget.parentElement?.querySelector('.data-tooltip') as HTMLElement;
                                    if (tooltip) {
                                        tooltip.style.left = `${point.x}px`;
                                        tooltip.style.top = `${point.y - 20}px`;
                                        tooltip.style.opacity = '1';
                                        tooltip.textContent = `${point.value} req`;
                                    }
                                }}
                                onMouseLeave={() => {
                                    const tooltip = document.querySelector('.data-tooltip') as HTMLElement;
                                    if (tooltip) tooltip.style.opacity = '0';
                                }}
                            />
                        ))}

                        {/* Tooltip */}
                        <text
                            className="data-tooltip"
                            style={{
                                position: 'absolute',
                                opacity: 0,
                                pointerEvents: 'none',
                                fontSize: '10px',
                                fill: 'white',
                                background: 'rgba(0, 0, 0, 0.8)',
                                padding: '2px 6px',
                                borderRadius: '4px',
                                transition: 'opacity 0.2s',
                            }}
                        />
                    </svg>
                </div>

                {/* Timeline */}
                <div className="flex justify-between text-xs text-gray-500 mt-2">
                    <span>-10m</span>
                    <span>-8m</span>
                    <span>-6m</span>
                    <span>-4m</span>
                    <span>-2m</span>
                    <span>Ahora</span>
                </div>
            </div>

            {/* Estado del Sistema */}
            <div className="mt-6 pt-6 border-t border-gray-800">
                <h3 className="text-sm font-semibold text-gray-300 mb-3">
                    Estado del Sistema
                </h3>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                        { service: 'API Gateway', status: 'healthy', latency: '12ms' },
                        { service: 'Database', status: 'healthy', latency: '45ms' },
                        { service: 'AI Service', status: 'healthy', latency: '89ms' },
                        { service: 'WebSocket', status: 'healthy', latency: '8ms' },
                        { service: 'Cache', status: 'warning', latency: '120ms' },
                        { service: 'Email', status: 'healthy', latency: '250ms' },
                        { service: 'SMS', status: 'error', latency: 'N/A' },
                        { service: 'Analytics', status: 'healthy', latency: '65ms' },
                    ].map((service, i) => (
                        <div key={i} className="flex items-center justify-between p-2 bg-gray-800/30 rounded">
                            <div>
                                <div className="text-xs font-medium text-gray-300">
                                    {service.service}
                                </div>
                                <div className="text-xs text-gray-500">
                                    {service.latency}
                                </div>
                            </div>

                            <div className={`w-2 h-2 rounded-full ${service.status === 'healthy' ? 'bg-green-500' :
                                service.status === 'warning' ? 'bg-yellow-500' :
                                    'bg-red-500'
                                }`} />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

// Generar puntos para el gráfico
const generateActivityPoints = (activity: number[]) => {
    const pointCount = activity.length;
    const points = [];

    for (let i = 0; i < pointCount; i++) {
        const x = (i / (pointCount - 1)) * 100 + '%';
        const y = 100 - (activity[i] / Math.max(...activity, 1)) * 100 + '%';
        points.push(`${x},${y}`);
    }

    return points.join(' ');
};

// Generar puntos de datos
const generateDataPoints = (activity: number[]) => {
    const pointCount = activity.length;
    const points = [];

    for (let i = 0; i < pointCount; i++) {
        const x = (i / (pointCount - 1)) * 100; // Porcentaje del ancho
        const y = 100 - (activity[i] / Math.max(...activity, 1)) * 100; // Porcentaje del alto
        points.push({ x: `${x}%`, y: `${y}%`, value: activity[i] });
    }

    return points;
};

// Generar actividad mock
const generateMockActivity = () => {
    return Array.from({ length: 10 }, (_, i) =>
        Math.floor(Math.random() * 50) + 30 + Math.sin(i * 0.5) * 20
    );
};

export default LiveMetricsPanel;