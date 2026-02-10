import React from 'react';

export default function AnalyticsOverview() {
  const metrics = [
    { 
      label: 'Usuarios Activos', 
      value: '1,234', 
      change: '+12%', 
      color: 'text-green-600',
      icon: '👥'
    },
    { 
      label: 'Sesiones Hoy', 
      value: '456', 
      change: '+5%', 
      color: 'text-blue-600',
      icon: '💬'
    },
    { 
      label: 'Wellness Promedio', 
      value: '72%', 
      change: '+3%', 
      color: 'text-purple-600',
      icon: '📈'
    },
    { 
      label: 'Ingresos Hoy', 
      value: '$2,345', 
      change: '+18%', 
      color: 'text-green-600',
      icon: '💰'
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <h2 className="text-lg font-semibold mb-4">Resumen Analítico</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {metrics.map((metric, index) => (
          <div key={index} className="p-3 border rounded-lg hover:shadow-md transition">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-500">{metric.label}</p>
              <span className="text-lg">{metric.icon}</span>
            </div>
            <div className="flex items-baseline space-x-2">
              <p className="text-2xl font-bold">{metric.value}</p>
              <span className={`text-sm font-medium ${metric.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                {metric.change}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
