"use client";
import { motion } from 'framer-motion';
import { Lock, Zap } from 'lucide-react';

export default function SubscriptionBlocker() {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-[#050508]/90 backdrop-blur-md p-6"
        >
            <div className="bg-[#09090b] border border-[#00f0ff]/30 p-8 rounded-2xl max-w-sm text-center shadow-[0_0_50px_rgba(0,240,255,0.1)]">
                <div className="bg-[#00f0ff]/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Lock className="text-[#00f0ff]" size={32} />
                </div>

                <h2 className="text-white text-2xl font-bold mb-2">Ciclo de Trial Completado</h2>
                <p className="text-gray-400 text-sm mb-8">
                    Tu conexión neural gratuita ha finalizado. Para continuar con tu acompañamiento emocional, activa el plan Premium.
                </p>

                <button className="w-full bg-[#00f0ff] text-black font-bold py-4 rounded-full flex items-center justify-center gap-2 hover:shadow-[0_0_20px_#00f0ff] transition-all mb-4">
                    <Zap size={20} /> ACTIVAR PREMIUM
                </button>

                <button className="text-gray-500 text-xs hover:text-white transition-colors">
                    REVISAR HISTORIAL (LECTURA)
                </button>
            </div>
        </motion.div>
    );
}