'use client';
import { useState, useEffect } from 'react';

export default function Clock() {
    // Inicializa en null para evitar renderizar nada en el servidor
    const [time, setTime] = useState<string | null>(null);

    useEffect(() => {
        // Esto solo corre en el cliente
        setTime(new Date().toLocaleTimeString());
        const interval = setInterval(() => {
            setTime(new Date().toLocaleTimeString());
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    // Si no hay tiempo (server-side), no renderices nada o un placeholder vacío
    if (!time) return <span className="opacity-0">00:00:00</span>;

    return <span>{time}</span>;
}