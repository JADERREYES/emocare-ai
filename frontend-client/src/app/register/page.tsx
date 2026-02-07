"use client";
import { useState } from 'react';
import { motion } from 'framer-motion';

export default function Register() {
    const [form, setForm] = useState({ email: '', password: '', gender: 'male' });

    const handleRegister = async () => {
        // Aquí iría el fetch a tu backend /api/auth/register
        console.log("Registrando usuario:", form);
    };

    return (
        <div className="min-h-screen bg-[#050508] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-[#09090b] p-8 rounded-2xl border border-white/10 w-full max-w-md">
                <h2 className="text-[#00f0ff] text-2xl font-mono mb-6 uppercase tracking-tighter">New_Neural_Link // Register</h2>

                <input
                    type="email" placeholder="EMAIL_ADDRESS"
                    className="w-full bg-black border border-white/20 p-3 rounded mb-4 text-white font-mono outline-none focus:border-[#00f0ff]"
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                />

                <select
                    className="w-full bg-black border border-white/20 p-3 rounded mb-6 text-white font-mono"
                    onChange={(e) => setForm({ ...form, gender: e.target.value as any })}
                >
                    <option value="male">MALE_IDENT_BLUE</option>
                    <option value="female">FEMALE_IDENT_PINK</option>
                    <option value="other">OTHER_IDENT_MULTI</option>
                </select>

                <button
                    onClick={handleRegister}
                    className="w-full bg-[#00f0ff] text-black font-bold p-3 rounded-full hover:shadow-[0_0_20px_#00f0ff] transition-all"
                >
                    INITIALIZE_SESSION
                </button>
            </motion.div>
        </div>
    );
}