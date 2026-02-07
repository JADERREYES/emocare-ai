'use client';
import { motion } from 'framer-motion';
import NeuralCore from '@/components/NeuralCore';
import { Calendar, History, TrendingUp } from 'lucide-react';

export default function NeuralVault() {
    const mockHistory = [40, 50, 45, 60, 70, 65, 80, 85, 90, 92]; // Datos de los últimos 10 días

    return (
        <main className="min-h-screen bg-[#050508] p-8 scanlines">
            <div className="max-w-4xl mx-auto">
                <header className="flex items-center justify-between mb-12">
                    <div>
                        <h1 className="text-4xl font-black text-white uppercase tracking-tighter italic">Bóveda del Pasado</h1>
                        <p className="text-cyan-400 font-mono text-xs tracking-[0.4em] uppercase mt-1">Historial de Sincronización Neural</p>
                    </div>
                    <NeuralCore status="stable" />
                </header>

                {/* Gráfico de Sanación */}
                <div className="bg-white/5 border border-white/10 rounded-[3rem] p-10 mb-8 backdrop-blur-xl">
                    <div className="flex items-center gap-4 mb-10 text-gray-400">
                        <TrendingUp size={20} className="text-cyan-400" />
                        <span className="text-xs uppercase font-bold tracking-widest">Progreso de Resiliencia (30D)</span>
                    </div>

                    <div className="flex items-end justify-between h-48 gap-3">
                        {mockHistory.map((val, i) => (
                            <motion.div
                                key={i}
                                initial={{ height: 0 }}
                                animate={{ height: `${val}%` }}
                                className="flex-1 bg-gradient-to-t from-cyan-600/20 to-cyan-400 rounded-t-full relative group"
                            >
                                <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-white text-black text-[9px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity font-black">
                                    {val}%
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <JournalEntry date="05 FEB 2026" mood="Alta Resiliencia" color="text-cyan-400" />
                    <JournalEntry date="04 FEB 2026" mood="Estable" color="text-violet-400" />
                </div>
            </div>
        </main>
    );
}

function JournalEntry({ date, mood, color }: any) {
    return (
        <div className="p-6 bg-white/5 border border-white/5 rounded-3xl flex justify-between items-center hover:bg-white/10 transition-all cursor-pointer">
            <div className="flex items-center gap-4">
                <Calendar className="text-gray-600" size={18} />
                <div>
                    <p className="text-[10px] text-gray-500 font-mono">{date}</p>
                    <p className={`text-xs font-black uppercase ${color}`}>{mood}</p>
                </div>
            </div>
            <History size={16} className="text-gray-700" />
        </div>
    );
}