import React from 'react';

export default function ProgressStats() {
  const stats = [
    { label: 'Sesiones Completadas', value: '24', change: '+3' },
    { label: 'Días de Racha', value: '7', change: '+2' },
    { label: 'Ejercicios Completados', value: '15', change: '+5' },
    { label: 'Logros Desbloqueados', value: '8', change: '+1' },
  ];

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <h2 className="text-lg font-semibold mb-4">Estadísticas de Progreso</h2>
      <div className="grid grid-cols-2 gap-4">
        {stats.map((stat, index) => (
          <div key={index} className="p-3 bg-gray-50 rounded-lg">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-xs text-gray-500">{stat.label}</p>
              </div>
              <span className="text-green-600 text-sm font-medium">+{stat.change}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 pt-4 border-t">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Progreso semanal</span>
          <span className="text-sm font-medium text-green-600">+25%</span>
        </div>
        <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
          <div className="h-full bg-green-500 rounded-full" style={{ width: '75%' }}></div>
        </div>
      </div>
    </div>
  );
}
