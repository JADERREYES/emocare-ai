"use client";
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import NeuralCore from './NeuralCore';
import { Send, Heart, Sparkles } from 'lucide-react';

export default function InteractiveSanctuary() {
    const [message, setMessage] = useState('');
    const [status, setStatus] = useState<'stable' | 'attention' | 'intervention'>('stable');
    const [floatingNotes, setFloatingNotes] = useState<{ id: number, text: string, x: number }[]>([]);

    // Efecto: Cuando el usuario escribe mucho, el orbe se pone "atento" (Violeta)
    useEffect(() => {
        if (message.length > 20) setStatus('attention');
        else setStatus('stable');
    }, [message]);

    const positiveVibes = ["Eres valiente", "Todo fluye", "Respira profundo", "Paz interior", "Estás a salvo"];

    const triggerPositiveNote = () => {
        const note = {
            id: Date.now(),
            text: positiveVibes[Math.floor(Math.random() * positiveVibes.length)],
            x: Math.random() * 80 - 40
        };
        setFloatingNotes(prev => [...prev, note]);
        setTimeout(() => setFloatingNotes(prev => prev.filter(n => n.id !== note.id)), 4000);
    };

    return (
        <div className="min-h-screen bg-[#050508] flex flex-col items-center justify-between p-6 scanlines">
            {/* Zona del Orbe y Notas Flotantes */}
            <div className="flex-1 flex flex-col items-center justify-center relative w-full">
                <AnimatePresence>
                    {floatingNotes.map(note => (
                        <motion.div
                            key={note.id}
                            initial={{ y: 0, opacity: 0, scale: 0.5 }}
                            animate={{ y: -200, opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute text-[10px] font-mono text-[#00f0ff] uppercase tracking-widest bg-[#00f0ff]/10 px-3 py-1 rounded-full border border-[#00f0ff]/20"
                            style={{ left: `calc(50% + ${note.x}%)` }}
                        >
                            <Sparkles size={10} className="inline mr-1" /> {note.text}
                        </motion.div>
                    ))}
                </AnimatePresence>

                <NeuralCore status={status} />

                <motion.p
                    animate={{ opacity: [0.3, 0.6, 0.3] }}
                    transition={{ duration: 3, repeat: Infinity }}
                    className="mt-8 text-[10px] text-gray-500 tracking-[0.6em] uppercase"
                >
                    Sincronización Neural Activa
                </motion.p>
            </div>

            {/* Input de Chat Estilo Glassmorphism */}
            <div className="w-full max-w-2xl mb-8">
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-2 rounded-full flex items-center shadow-2xl">
                    <button onClick={triggerPositiveNote} className="p-3 text-gray-500 hover:text-[#7000ff] transition-colors">
                        <Heart size={20} />
                    </button>
                    <input
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Cuenta lo que sientes..."
                        className="flex-1 bg-transparent border-none outline-none px-4 text-sm text-white placeholder:text-gray-600 font-mono"
                    />
                    <button className="bg-[#00f0ff] p-3 rounded-full text-black hover:shadow-[0_0_20px_#00f0ff] transition-all">
                        <Send size={20} />
                    </button>
                </div>
            </div>
        </div>
    );
}