"use client";
import { useEffect, useState } from 'react';
import UserLiveNode from '@/components/UserLiveNode';

export default function DashboardPage() {
    const [activeUsers, setActiveUsers] = useState<any[]>([
        // Datos de ejemplo
        { 
            userId: '1', 
            name: 'Juan Pérez', 
            email: 'juan@example.com', 
            status: 'active', 
            wellnessScore: 75, 
            interactionCount: 12, 
            subscription: 'premium' 
        },
        { 
            userId: '2', 
            name: 'María García', 
            email: 'maria@example.com', 
            status: 'inactive', 
            wellnessScore: 45, 
            interactionCount: 5, 
            subscription: 'trial' 
        },
    ]);

    // Función para manejar actualizaciones
    const handleUserUpdate = (userId: string, data: any) => {
        console.log(`Actualizando usuario ${userId}:`, data);
        // Aquí iría la lógica real para actualizar en el backend
    };

    return (
        <div className="p-8 bg-[#050508] min-h-screen">
            <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
            <p className="text-gray-400 mb-8">Panel de control y monitoreo</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeUsers.map((user, index) => (
                    <UserLiveNode 
                        key={user.userId || index} 
                        user={user}
                        onUpdate={handleUserUpdate} // Ahora sí pasa la prop
                    />
                ))}
            </div>
        </div>
    );
}