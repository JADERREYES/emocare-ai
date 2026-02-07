import React from 'react';

export default function RecommendedActivities() {
  const activities = [
    { title: 'Meditación Guiada', duration: '10 min', category: 'Relajación' },
    { title: 'Ejercicio de Respiración', duration: '5 min', category: 'Mindfulness' },
    { title: 'Reflexión Diaria', duration: '15 min', category: 'Autoconocimiento' },
    { title: 'Rutina de Gratitud', duration: '5 min', category: 'Positividad' },
  ];

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <h2 className="text-lg font-semibold mb-4">Actividades Recomendadas</h2>
      <div className="space-y-3">
        {activities.map((activity, index) => (
          <div key={index} className="p-3 border rounded-lg hover:bg-gray-50 transition">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-medium">{activity.title}</h3>
                <p className="text-sm text-gray-500">{activity.category}</p>
              </div>
              <div className="text-right">
                <span className="text-sm font-medium">{activity.duration}</span>
                <button className="ml-2 text-blue-600 text-sm font-medium">
                  Iniciar →
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
