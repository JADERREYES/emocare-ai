'use client';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, PhoneCall } from 'lucide-react';
import { io } from 'socket.io-client';

export default function CrisisMonitor() {
    const [activeCrisis, setActiveCrisis] = useState<any>(null);

    useEffect(() => {
        const socket = io('http://192.168.20.25:3000');

        socket.on('CRISIS_ALERT', (data) => {
            setActiveCrisis(data);
            // Opcional: Sonido de alerta
            const audio = new Audio('/alert-siren.mp3');
            audio.play();
        });

        return () => { socket.disconnect(); };
    }, []);

    return (
        <AnimatePresence>
            {activeCrisis && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[999] bg-red-900/40 backdrop-blur-xl flex items-center justify-center p-4"
                >
                    <div className="bg-black border-2 border-red-500 p-8 rounded-3xl max-w-lg w-full shadow-[0_0_100px_rgba(255,0,0,0.5)]">
                        <div className="flex items-center gap-4 text-red-500 mb-6 animate-pulse">
                            <AlertTriangle size={48} />
                            <h2 className="text-3xl font-black uppercase tracking-tighter">Protocolo de Crisis</h2>
                        </div>

                        <div className="space-y-4 font-mono text-sm mb-8">
                            <p className="text-gray-400">USUARIO: <span className="text-white">{activeCrisis.userName}</span></p>
                            <p className="text-gray-400">ID: <span className="text-white">{activeCrisis.userId}</span></p>
                            <div className="bg-red-500/10 p-4 border border-red-500/20 rounded-lg">
                                <p className="text-red-200 italic">"{activeCrisis.message}"</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <button
                                onClick={() => setActiveCrisis(null)}
                                className="bg-white/10 text-white py-4 rounded-xl hover:bg-white/20 transition-all"
                            >
                                IGNORAR (BAJO RIESGO)
                            </button>
                            <button className="bg-red-600 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-red-500 transition-all shadow-lg shadow-red-600/20">
                                <PhoneCall size={20} /> INTERVENIR
                            </button>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}