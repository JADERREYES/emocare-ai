'use client';
import { useCore } from '@/hooks/useCore';
import { motion } from 'framer-motion';
import { Activity, ShieldAlert, Zap } from 'lucide-react';

export default function AdminControls() {
    const { status, forceState } = useCore();

    const colors = {
        stable: '#00f0ff',
        attention: '#f0ff00',
        intervention: '#ff0055'
    };

    return (
        <div className="p-6 bg-[#09090b] border border-white/10 rounded-2xl shadow-2xl">
            <h3 className="text-xs uppercase tracking-[0.3em] text-gray-500 mb-6 flex items-center gap-2">
                <Activity size={14} className="animate-pulse" /> Control del Núcleo Neural
            </h3>

            <div className="flex flex-col gap-4">
                <button
                    onClick={() => forceState('stable')}
                    className="group relative p-4 bg-black border border-[#00f0ff]/20 rounded-xl overflow-hidden transition-all hover:border-[#00f0ff]"
                >
                    <div className="relative z-10 flex justify-between items-center text-[#00f0ff]">
                        <span className="font-mono text-xs">ESTADO_ESTABLE</span>
                        <Zap size={16} />
                    </div>
                </button>

                <button
                    onClick={() => forceState('attention')}
                    className="p-4 bg-black border border-yellow-500/20 rounded-xl text-yellow-500 transition-all hover:bg-yellow-500/10"
                >
                    <div className="flex justify-between items-center text-xs font-mono uppercase">
                        <span>Alerta_Nivel_1</span>
                        <ShieldAlert size={16} />
                    </div>
                </button>

                <button
                    onClick={() => forceState('intervention')}
                    className="p-4 bg-black border border-red-600/20 rounded-xl text-red-600 transition-all hover:bg-red-600/10 animate-pulse"
                >
                    <div className="flex justify-between items-center text-xs font-mono uppercase">
                        <span>Intervención_Crítica</span>
                        <Zap size={16} />
                    </div>
                </button>
            </div>

            <div className="mt-8 pt-6 border-t border-white/5">
                <div className="text-[10px] text-gray-600 mb-2 uppercase">Monitor_Status</div>
                <div
                    className="h-1 rounded-full transition-all duration-1000"
                    style={{ backgroundColor: colors[status], boxShadow: `0 0 20px ${colors[status]}` }}
                />
            </div>
        </div>
    );
}