"use client";
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ChatInterface() {
    const [isChatActive, setIsChatActive] = useState(true);
    const [sessionData, setSessionData] = useState({ score: 88, streak: 5 });

    const endSession = () => {
        // Aquí podrías llamar al backend para obtener los resultados finales reales
        setIsChatActive(false);
    };

    return (
        <div className="relative min-h-screen flex flex-col items-center justify-center p-6">
            <AnimatePresence mode="wait">
                {isChatActive ? (
                    <motion.div
                        key="chat"
                        exit={{ opacity: 0, y: -20 }}
                        className="w-full max-w-2xl flex flex-col gap-4"
                    >
                        {/* ... Tu UI de mensajes aquí ... */}
                        <div className="h-96 overflow-y-auto border border-white/10 p-4 rounded-2xl">
                            <p className="text-gray-500 font-mono text-xs">Conversación neural en curso...</p>
                        </div>

                        <button
                            onClick={endSession}
                            className="mt-4 border border-red-500/50 text-red-500 py-3 rounded-full text-xs font-black hover:bg-red-500/10 transition-all uppercase tracking-widest"
                        >
                            Finalizar Sincronización y Ver Progreso
                        </button>
                    </motion.div>
                ) : (
                    <motion.div
                        key="journal"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                    >
                        {/* AQUÍ APARECE EL DIARIO HOLOGRÁFICO */}

                        <button
                            onClick={() => setIsChatActive(true)}
                            className="mt-8 text-gray-500 text-[10px] uppercase tracking-[0.4em] hover:text-white transition-colors"
                        >
                            Reiniciar Nuevo Ciclo
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}