import React from 'react';

export default function QuickActions() {
  const actions = [
    { icon: '💬', label: 'Chat AI', color: 'bg-blue-100 text-blue-600' },
    { icon: '📝', label: 'Diario', color: 'bg-green-100 text-green-600' },
    { icon: '🧘', label: 'Meditar', color: 'bg-purple-100 text-purple-600' },
    { icon: '📚', label: 'Recursos', color: 'bg-yellow-100 text-yellow-600' },
  ];

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <h2 className="text-lg font-semibold mb-4">Acciones Rápidas</h2>
      <div className="grid grid-cols-2 gap-3">
        {actions.map((action, index) => (
          <button
            key={index}
            className={`${action.color} p-4 rounded-lg flex flex-col items-center justify-center space-y-2 hover:opacity-90 transition`}
          >
            <span className="text-2xl">{action.icon}</span>
            <span className="text-sm font-medium">{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
