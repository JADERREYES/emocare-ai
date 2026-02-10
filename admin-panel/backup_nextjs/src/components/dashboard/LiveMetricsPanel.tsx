'use client';
import { useState, useEffect } from 'react';

export default function LiveMetricsPanel() {
    const [metrics, setMetrics] = useState({
        activeUsers: 0,
        moodIndex: 0,
        stressLevel: 0
    });

    useEffect(() => {
        // Simulación de datos en vivo (Aquí conectarías con WebSocket)
        const interval = setInterval(() => {
            setMetrics(prev => ({
                activeUsers: prev.activeUsers + Math.floor(Math.random() * 2),
                moodIndex: 60 + Math.random() * 10,
                stressLevel: 30 + Math.random() * 5
            }));
        }, 3000);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4">
            {/* Tarjeta Usuarios */}
            <div className="bg-black/40 border border-blue-500/30 p-4 rounded-xl">
                <h3 className="text-gray-400 text-sm">Usuarios Activos</h3>
                <div className="text-3xl font-bold text-blue-400 mt-2">
                    {metrics.activeUsers}
                </div>
            </div>

            {/* Tarjeta Ánimo Global */}
            <div className="bg-black/40 border border-green-500/30 p-4 rounded-xl">
                <h3 className="text-gray-400 text-sm">Índice de Ánimo</h3>
                <div className="text-3xl font-bold text-green-400 mt-2">
                    {metrics.moodIndex.toFixed(1)}%
                </div>
            </div>

            {/* Tarjeta Nivel Estrés */}
            <div className="bg-black/40 border border-red-500/30 p-4 rounded-xl">
                <h3 className="text-gray-400 text-sm">Nivel de Estrés (Global)</h3>
                <div className="text-3xl font-bold text-red-400 mt-2">
                    {metrics.stressLevel.toFixed(1)}%
                </div>
            </div>
        </div>
    );
}