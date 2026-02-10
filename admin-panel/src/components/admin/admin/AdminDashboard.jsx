"use client";
import { useEffect, useState } from 'react';

// Componente temporal para mostrar que funciona
export default function AdminDashboard() {
    const [message, setMessage] = useState('Cargando dashboard...');

    useEffect(() => {
        // Simular carga
        setTimeout(() => {
            setMessage('Dashboard de Administración - Funcionando');
        }, 1000);
    }, []);

    return (
        <div className="p-8 bg-[#050508] min-h-screen">
            <h1 className="text-3xl font-bold text-white mb-4">
                {message}
            </h1>
            <div className="bg-gray-800 p-4 rounded-lg">
                <p className="text-gray-300">
                    Este es el panel de administración. Aquí podrás:
                </p>
                <ul className="list-disc pl-6 mt-2 text-gray-400">
                    <li>Ver estadísticas de usuarios</li>
                    <li>Gestionar contenido</li>
                    <li>Monitorear actividad</li>
                    <li>Configurar sistema</li>
                </ul>
            </div>
        </div>
    );
}