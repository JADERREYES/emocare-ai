import React from 'react';

export default function MoodTracker() {
  const moodData = [
    { day: 'Lun', mood: '😊', value: 80 },
    { day: 'Mar', mood: '🙂', value: 65 },
    { day: 'Mié', mood: '😐', value: 50 },
    { day: 'Jue', mood: '😊', value: 85 },
    { day: 'Vie', mood: '😔', value: 40 },
    { day: 'Sáb', mood: '🙂', value: 70 },
    { day: 'Dom', mood: '😊', value: 90 },
  ];

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <h2 className="text-lg font-semibold mb-4">Seguimiento de Estado de Ánimo</h2>
      <div className="flex items-end h-32 space-x-2">
        {moodData.map((item, index) => (
          <div key={index} className="flex-1 flex flex-col items-center">
            <div className="text-xs text-gray-500 mb-1">{item.day}</div>
            <div
              className="w-8 bg-blue-500 rounded-t-lg transition-all duration-300"
              style={{ height: `${item.value}%` }}
            />
            <div className="text-lg mt-2">{item.mood}</div>
          </div>
        ))}
      </div>
      <div className="mt-4 pt-4 border-t">
        <p className="text-sm text-gray-600">
          <span className="font-medium">Tendencia:</span> Mejora constante esta semana
        </p>
      </div>
    </div>
  );
}
