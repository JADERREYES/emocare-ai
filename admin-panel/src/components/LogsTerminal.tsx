'use client';

import { useState, useEffect, useRef } from 'react';
import { useWebSocket } from './WebSocketProvider';

interface LogEntry {
    id: string;
    timestamp: Date;
    type: 'info' | 'warning' | 'error' | 'success';
    message: string;
    source: string;
    data?: any; // Agregar propiedad opcional 'data'
}

export default function LogsTerminal() {
    const [logs, setLogs] = useState<LogEntry[]>([
        {
            id: '1',
            timestamp: new Date(),
            type: 'info',
            message: 'Sistema de logs inicializado',
            source: 'system',
        },
    ]);
    const [isAutoScroll, setIsAutoScroll] = useState(true);
    const terminalRef = useRef<HTMLDivElement>(null);
    const { socket, isConnected } = useWebSocket();

    useEffect(() => {
        if (socket && isConnected) {
            // Escuchar eventos en tiempo real
            socket.on('user_action_log', (data: any) => {
                addLog({
                    type: 'info',
                    message: `Acción de usuario: ${data.action}`,
                    source: 'admin',
                    data, // Ahora 'data' es válida porque está en la interfaz
                });
            });

            socket.on('user_created', (data: any) => {
                addLog({
                    type: 'success',
                    message: `Nuevo usuario registrado: ${data.email}`,
                    source: 'system',
                    data, // Ahora 'data' es válida
                });
            });

            socket.on('payment_received', (data: any) => {
                addLog({
                    type: 'success',
                    message: `Pago recibido: $${data.amount} de ${data.email}`,
                    source: 'payment',
                    data, // Ahora 'data' es válida
                });
            });
        }
    }, [socket, isConnected]);

    const addLog = (log: Omit<LogEntry, 'id' | 'timestamp'>) => {
        const newLog: LogEntry = {
            ...log,
            id: Date.now().toString(),
            timestamp: new Date(),
        };

        setLogs((prev) => {
            const newLogs = [...prev, newLog];
            // Mantener solo los últimos 100 logs
            return newLogs.slice(-100);
        });
    };

    // Auto-scroll
    useEffect(() => {
        if (isAutoScroll && terminalRef.current) {
            terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
        }
    }, [logs, isAutoScroll]);

    const getTypeColor = (type: LogEntry['type']) => {
        switch (type) {
            case 'error': return 'text-red-400';
            case 'warning': return 'text-yellow-400';
            case 'success': return 'text-green-400';
            default: return 'text-blue-400';
        }
    };

    const formatTime = (date: Date) => {
        return date.toLocaleTimeString('es-CO', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
        });
    };

    const handleTestLog = () => {
        addLog({
            type: 'info',
            message: 'Log de prueba generado manualmente',
            source: 'test',
        });
    };

    const handleClearLogs = () => {
        setLogs([]);
    };

    return (
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 h-96 flex flex-col">
            <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-4">
                    <h3 className="text-lg font-semibold text-green-400">
                        Terminal de Eventos
                    </h3>
                    <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                        <span className="text-sm">{isConnected ? 'Conectado' : 'Desconectado'}</span>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={handleTestLog}
                        className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-sm"
                    >
                        Test
                    </button>
                    <button
                        onClick={handleClearLogs}
                        className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-sm"
                    >
                        Limpiar
                    </button>
                    <label className="flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            checked={isAutoScroll}
                            onChange={(e) => setIsAutoScroll(e.target.checked)}
                            className="rounded"
                        />
                        Auto-scroll
                    </label>
                </div>
            </div>

            <div
                ref={terminalRef}
                className="flex-1 bg-black rounded p-3 font-mono text-sm overflow-y-auto scrollbar-thin scrollbar-thumb-gray-700"
            >
                {logs.length === 0 ? (
                    <div className="text-gray-500 italic">No hay logs disponibles</div>
                ) : (
                    logs.map((log) => (
                        <div key={log.id} className="mb-1 border-l-4 border-green-500 pl-2">
                            <div className="flex items-start gap-3">
                                <span className="text-gray-400 min-w-[85px]">
                                    [{formatTime(log.timestamp)}]
                                </span>
                                <span className={`min-w-[60px] ${getTypeColor(log.type)}`}>
                                    [{log.type.toUpperCase()}]
                                </span>
                                <span className="text-cyan-300 min-w-[60px]">
                                    [{log.source}]
                                </span>
                                <span className="text-gray-300 flex-1">{log.message}</span>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <div className="mt-3 text-xs text-gray-400 flex justify-between">
                <div>Total logs: {logs.length}</div>
                <div className="flex gap-4">
                    <span className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                        Sistema
                    </span>
                    <span className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                        Usuario
                    </span>
                    <span className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                        Pago
                    </span>
                </div>
            </div>
        </div>
    );
}