"use client";
import { motion } from 'framer-motion';

export default function NeuralVault({ history }: { history: any[] }) {
    return (
        <div className="p-8 bg-white/5 border border-white/10 rounded-[2.5rem] backdrop-blur-xl">
            <h3 className="text-white font-black text-xl uppercase tracking-tighter mb-8 italic">Bóveda de Sanación</h3>

            <div className="flex items-end justify-between h-40 gap-3">
                {history.map((day, i) => (
                    <div key={i} className="flex flex-col items-center flex-1 gap-2">
                        <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: `${day.score}%` }}
                            className="w-full rounded-full shadow-[0_0_20px_rgba(255,255,255,0.1)]"
                            style={{
                                background: day.score > 60 ? 'linear-gradient(to top, #00f0ff, #7000ff)' : '#333',
                                opacity: day.score / 100 + 0.2
                            }}
                        />
                        <span className="text-[8px] text-gray-600 font-mono">{day.date}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}