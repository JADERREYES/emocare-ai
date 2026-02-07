"use client";
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import NeuralCore from '@/components/NeuralCore';
import { CheckCircle2 } from 'lucide-react';

export default function SuccessPage() {
    const router = useRouter();
    const [syncComplete, setSyncComplete] = useState(false);

    useEffect(() => {
        // Simulamos la sincronización de la suscripción con la red neural
        const timer = setTimeout(() => setSyncComplete(true), 3500);
        return () => clearTimeout(timer);
    }, []);

    return (
        <div className="min-h-screen bg-[#050508] flex flex-col items-center justify-center scanlines overflow-hidden p-6">
            <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative z-10 text-center"
            >
                {/* El orbe reacciona a la sincronización */}
                <NeuralCore status={syncComplete ? 'stable' : 'attention'} score={syncComplete ? 100 : 85} />

                <div className="mt-12 space-y-6">
                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.5 }}
                    >
                        <h1 className="text-[#00f0ff] font-black text-4xl tracking-tighter uppercase">
                            {syncComplete ? 'Sincronización Exitosa' : 'Validando Transacción...'}
                        </h1>
                        <p className="text-gray-500 font-mono text-sm tracking-[0.2em] mt-2">
                            {syncComplete ? 'Acceso Premium de Nivel 4 Concedido' : 'Conectando con el Nodo de Pagos'}
                        </p>
                    </motion.div>

                    {syncComplete && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="flex flex-col items-center"
                        >
                            <div className="bg-[#00f0ff]/10 p-4 rounded-full border border-[#00f0ff]/30 mb-8">
                                <CheckCircle2 className="text-[#00f0ff]" size={40} />
                            </div>
                            <button
                                onClick={() => router.push('/chat')}
                                className="bg-white text-black font-black px-12 py-4 rounded-full hover:shadow-[0_0_40px_rgba(255,255,255,0.4)] transition-all uppercase text-sm tracking-widest"
                            >
                                Ingresar al Santuario
                            </button>
                        </motion.div>
                    )}
                </div>
            </motion.div>

            {/* Partículas ascendentes de éxito */}
            {syncComplete && (
                <div className="absolute inset-0 pointer-events-none">
                    {[...Array(15)].map((_, i) => (
                        <motion.div
                            key={i}
                            initial={{ y: '110vh', x: `${Math.random() * 100}vw`, opacity: 0 }}
                            animate={{ y: '-10vh', opacity: [0, 1, 0] }}
                            transition={{ duration: 2 + Math.random() * 3, repeat: Infinity, delay: Math.random() * 2 }}
                            className="w-[1px] h-20 bg-gradient-to-t from-transparent via-[#00f0ff] to-transparent absolute"
                        />
                    ))}
                </div>
            )}
        </div>
    );
}