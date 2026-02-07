"use client";
import { motion } from 'framer-motion';

export default function NeuralCore({ status = 'stable' }: { status?: string }) {
    const colors: any = {
        stable: '#00f0ff',
        attention: '#7000ff',
        intervention: '#ff0055'
    };

    return (
        <div className="relative flex items-center justify-center w-64 h-64">
            {/* Orbe Central Respirando */}
            <motion.div
                animate={{
                    scale: [1, 1.1, 1],
                    boxShadow: [
                        `0 0 20px ${colors[status]}44`,
                        `0 0 60px ${colors[status]}66`,
                        `0 0 20px ${colors[status]}44`
                    ],
                }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="w-32 h-32 rounded-full border border-white/20 relative z-10 flex items-center justify-center"
                style={{ background: `radial-gradient(circle at 30% 30%, ${colors[status]}33, #000)` }}
            >
                <div className="text-[10px] font-mono tracking-widest text-white opacity-50 uppercase">{status}</div>
            </motion.div>

            {/* Anillos Sci-Fi */}
            <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                className="absolute w-full h-full border border-dashed rounded-full opacity-20"
                style={{ borderColor: colors[status] }}
            />
        </div>
    );
}