"use client";

interface UserLiveNodeProps {
    key?: any;
    user: any;
    onUpdate?: (userId: string, data: any) => void; // Hacer opcional
}

export default function UserLiveNode({ user, onUpdate }: UserLiveNodeProps) {
    // Función por defecto si no se proporciona onUpdate
    const handleUpdate = (userId: string, data: any) => {
        if (onUpdate) {
            onUpdate(userId, data);
        } else {
            console.log(`Actualizar usuario ${userId}:`, data);
        }
    };

    return (
        <div className="bg-gray-900 border border-cyan-500/30 rounded-lg p-4 shadow-lg">
            <div className="flex items-center justify-between mb-3">
                <div>
                    <h3 className="text-cyan-300 font-mono text-sm">{user.name || 'Usuario'}</h3>
                    <p className="text-gray-400 text-xs">{user.email || 'Sin email'}</p>
                </div>
                <div className={`px-2 py-1 rounded text-xs ${user.status === 'active' ? 'bg-green-900/50 text-green-300' : 'bg-red-900/50 text-red-300'}`}>
                    {user.status || 'inactive'}
                </div>
            </div>
            <div className="space-y-2">
                <div className="flex justify-between">
                    <span className="text-gray-400 text-sm">Wellness:</span>
                    <span className="text-cyan-200">{user.wellnessScore || 50}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-gray-400 text-sm">Interacciones:</span>
                    <span className="text-cyan-200">{user.interactionCount || 0}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-gray-400 text-sm">Suscripción:</span>
                    <span className="text-cyan-200">{user.subscription || 'trial'}</span>
                </div>
            </div>
            <button
                onClick={() => handleUpdate(user.userId || user._id, { status: 'active' })}
                className="mt-4 w-full bg-cyan-600 hover:bg-cyan-700 text-white py-2 rounded text-sm transition"
            >
                Activar Usuario
            </button>
        </div>
    );
}