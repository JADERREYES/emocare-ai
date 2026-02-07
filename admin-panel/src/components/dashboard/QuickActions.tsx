import React from 'react';

export default function QuickActions() {
  const actions = [
    { 
      label: 'Nueva Campaña', 
      icon: '📧', 
      color: 'bg-blue-100 text-blue-600 hover:bg-blue-200',
      onClick: () => console.log('Nueva Campaña')
    },
    { 
      label: 'Generar Reporte', 
      icon: '📊', 
      color: 'bg-green-100 text-green-600 hover:bg-green-200',
      onClick: () => console.log('Generar Reporte')
    },
    { 
      label: 'Ver Alertas', 
      icon: '⚠️', 
      color: 'bg-yellow-100 text-yellow-600 hover:bg-yellow-200',
      onClick: () => console.log('Ver Alertas')
    },
    { 
      label: 'Configurar Sistema', 
      icon: '⚙️', 
      color: 'bg-purple-100 text-purple-600 hover:bg-purple-200',
      onClick: () => console.log('Configurar Sistema')
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <h2 className="text-lg font-semibold mb-4">Acciones Rápidas</h2>
      <div className="grid grid-cols-2 gap-3">
        {actions.map((action, index) => (
          <button
            key={index}
            className={`${action.color} p-3 rounded-lg flex flex-col items-center justify-center space-y-2 transition duration-200`}
            onClick={action.onClick}
          >
            <span className="text-xl">{action.icon}</span>
            <span className="text-sm font-medium">{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
