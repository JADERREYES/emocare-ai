"use client";
import axios from 'axios';
import { Zap } from 'lucide-react';

export default function PayButton() {
    const handlePayment = async () => {
        try {
            const token = localStorage.getItem('token');
            const { data } = await axios.post('http://192.168.20.25:3000/payments/create-checkout', {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            // Redirigir a Stripe
            window.location.href = data.url;
        } catch (error) {
            alert("Error al inicializar pasarela neural.");
        }
    };

    return (
        <button
            onClick={handlePayment}
            className="bg-[#00f0ff] text-black font-black px-8 py-4 rounded-full shadow-[0_0_30px_#00f0ff] hover:scale-105 transition-all flex items-center gap-3"
        >
            <Zap size={20} fill="black" /> ACTIVAR_NIVEL_PREMIUM
        </button>
    );
}