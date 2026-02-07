"use client";
import { useState } from 'react';
import axios from 'axios';

export default function AdminLogin() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const loginAdmin = async () => {
        try {
            const res = await axios.post('http://localhost:3000/api/auth/login', { email, password });
            if (res.data.role !== 'admin') {
                alert("ACCESS_DENIED: Insufficient Privileges");
                return;
            }
            localStorage.setItem('admin_token', res.data.token);
            window.location.href = '/admin/dashboard';
        } catch (e) {
            alert("AUTH_FAILED: Check credentials");
        }
    };

    return (
        <div className="min-h-screen bg-[#020203] flex items-center justify-center font-mono">
            <div className="border-t-4 border-[#00f0ff] bg-[#09090b] p-10 shadow-2xl">
                <h1 className="text-[#00f0ff] text-xl mb-8">EMOCARE_ADMIN_AUTH</h1>
                <input
                    type="email" placeholder="ADMIN_IDENTITY"
                    className="block w-full bg-black border border-white/10 p-4 mb-4 text-cyan-500"
                    onChange={(e) => setEmail(e.target.value)}
                />
                <input
                    type="password" placeholder="SECURE_PASS"
                    className="block w-full bg-black border border-white/10 p-4 mb-8 text-cyan-500"
                    onChange={(e) => setPassword(e.target.value)}
                />
                <button
                    onClick={loginAdmin}
                    className="w-full bg-transparent border border-[#00f0ff] text-[#00f0ff] p-4 hover:bg-[#00f0ff] hover:text-black transition-all"
                >
                    VERIFY_AUTHORITY
                </button>
            </div>
        </div>
    );
}