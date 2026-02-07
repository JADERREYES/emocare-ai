import React from 'react';

export default function UserActivityFeed() {
  const activities = [
    { id: 1, user: 'Ana García', action: 'completó un ejercicio de mindfulness', time: 'Hace 5 min', icon: '🧘' },
    { id: 2, user: 'Carlos López', action: 'inició sesión por primera vez', time: 'Hace 12 min', icon: '👤' },
    { id: 3, user: 'María Rodríguez', action: 'actualizó su perfil de bienestar', time: 'Hace 25 min', icon: '📝' },
    { id: 4, user: 'Juan Pérez', action: 'compartió un logro de bienestar', time: 'Hace 40 min', icon: '🎯' },
    { id: 5, user: 'Laura Martínez', action: 'completó una sesión de chat', time: 'Hace 1 hora', icon: '💬' },
  ];

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <h2 className="text-lg font-semibold mb-4">Actividad de Usuarios</h2>
      <div className="space-y-3">
        {activities.map((activity) => (
          <div key={activity.id} className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-lg">{activity.icon}</span>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">{activity.user}</p>
              <p className="text-xs text-gray-500">{activity.action}</p>
            </div>
            <span className="text-xs text-gray-400">{activity.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
