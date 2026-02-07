"use client";
import { motion } from 'framer-motion';
import { ShieldAlert, ZapOff } from 'lucide-react';

export default function NeuralLockScreen() {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-[9999] bg-[#050508] flex flex-col items-center justify-center p-6 overflow-hidden"
        >
            {/* Efecto de Glitch de Fondo */}
            <div className="absolute inset-0 opacity-20 scanlines pointer-events-none" />
            <motion.div
                animate={{
                    x: [-2, 2, -2],
                    opacity: [0.1, 0.15, 0.1]
                }}
                transition={{ duration: 0.2, repeat: Infinity }}
                className="absolute inset-0 bg-red-900/10"
            />

            <div className="relative text-center z-10">
                <motion.div
                    animate={{ rotate: [0, -10, 10, 0] }}
                    transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 3 }}
                    className="mb-8 flex justify-center"
                >
                    <div className="relative">
                        <ZapOff className="text-red-500 relative z-10" size={80} />
                        <div className="absolute inset-0 bg-red-500 blur-3xl opacity-20" />
                    </div>
                </motion.div>

                <h1 className="text-5xl font-black text-white tracking-tighter uppercase mb-4">
                    Neural_Link <span className="text-red-600 italic">Severed</span>
                </h1>

                <div className="max-w-md mx-auto space-y-6">
                    <p className="text-gray-500 font-mono text-[10px] tracking-[0.4em] uppercase leading-relaxed">
                        Protocolo de seguridad 403 activado. Tu enlace con el núcleo de EmoCare ha sido revocado por la administración central.
                    </p>

                    <div className="bg-red-500/5 border border-red-500/20 p-4 rounded-xl">
                        <p className="text-red-500 font-mono text-[9px] uppercase tracking-widest">
                            Motivo: Violación de términos de uso o comportamiento malintencionado detectado.
                        </p>
                    </div>
                </div>

                <button
                    onClick={() => window.location.href = 'mailto:support@emocare.ai'}
                    className="mt-12 text-white border border-white/10 px-8 py-3 rounded-full text-[9px] font-black tracking-[0.5em] hover:bg-white/5 transition-all"
                >
                    APELAR DESCONEXIÓN
                </button>
            </div>

            <footer className="absolute bottom-10 font-mono text-[8px] text-gray-800 uppercase tracking-[1em]">
                System_Locked // No_Access_Granted
            </footer>
        </motion.div>
    );
}