"use client";
import { motion } from 'framer-motion';
import { Share2, Trophy, Sparkles } from 'lucide-react';

export default function HolographicJournal({ score, streak }: { score: number, streak: number }) {
    return (
        <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="p-1 bg-gradient-to-tr from-cyan-400 to-violet-600 rounded-[3rem] shadow-[0_0_60px_rgba(0,240,255,0.3)] max-w-sm mx-auto"
        >
            <div className="bg-[#050508] rounded-[2.9rem] p-8 text-center border border-white/5">
                <div className="relative inline-block mb-4">
                    <Trophy className="text-yellow-400 relative z-10" size={48} />
                    <motion.div animate={{ scale: [1, 1.4, 1], opacity: [0.2, 0.4, 0.2] }} transition={{ repeat: Infinity, duration: 2 }} className="absolute inset-0 bg-yellow-400 blur-2xl rounded-full" />
                </div>

                <h2 className="text-2xl font-black text-white uppercase tracking-tighter mb-1">Evolución Neural</h2>
                <p className="text-[10px] text-cyan-400 font-mono tracking-[0.4em] mb-8 uppercase">Nivel: Ascendido</p>

                <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="bg-white/5 p-4 rounded-3xl border border-white/10">
                        <p className="text-[9px] text-gray-500 uppercase font-bold">Resiliencia</p>
                        <p className="text-3xl font-black text-white">{score}%</p>
                    </div>
                    <div className="bg-white/5 p-4 rounded-3xl border border-white/10">
                        <p className="text-[9px] text-gray-500 uppercase font-bold">Racha</p>
                        <p className="text-3xl font-black text-white">{streak}d</p>
                    </div>
                </div>

                <button className="w-full bg-white text-black font-black py-4 rounded-full flex items-center justify-center gap-2 hover:scale-105 transition-all shadow-xl">
                    <Share2 size={18} /> COMPARTIR MI LOGRO
                </button>
            </div>
        </motion.div>
    );
}