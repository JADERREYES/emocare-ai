"use client";
import { motion } from 'framer-motion';

export default function UserLiveNode({ user }: any) {
    const getStatusColor = (status: string) => {
        if (status === 'stable') return '#00f0ff';
        if (status === 'attention') return '#7000ff';
        return '#ff0055';
    };

    return (
        <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-[#09090b] border border-white/5 p-4 rounded-xl flex items-center gap-4 relative overflow-hidden group"
        >
            {/* Indicador de Energía Lateral */}
            <div
                className="absolute left-0 top-0 bottom-0 w-1 opacity-50 group-hover:opacity-100 transition-opacity"
                style={{ backgroundColor: getStatusColor(user.sentiment) }}
            />

            {/* Avatar Minimalista con Glow */}
            <div className="w-12 h-12 rounded-lg bg-black border border-white/10 flex items-center justify-center relative">
                <div
                    className="w-2 h-2 rounded-full animate-pulse"
                    style={{ backgroundColor: getStatusColor(user.sentiment), boxShadow: `0 0 10px ${getStatusColor(user.sentiment)}` }}
                />
            </div>

            <div className="flex-1">
                <div className="flex justify-between items-start">
                    <h4 className="text-xs font-bold text-white uppercase tracking-tight">{user.email.split('@')[0]}</h4>
                    <span className="text-[9px] text-gray-600 font-mono">ID_{user._id.slice(-4)}</span>
                </div>
                <div className="flex items-center gap-3 mt-1">
                    <div className="flex-1 h-[2px] bg-white/5 rounded-full overflow-hidden">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${user.score}%` }}
                            className="h-full"
                            style={{ backgroundColor: getStatusColor(user.sentiment) }}
                        />
                    </div>
                    <span className="text-[10px] font-mono" style={{ color: getStatusColor(user.sentiment) }}>
                        {user.score}%
                    </span>
                </div>
            </div>
        </motion.div>
    );
}