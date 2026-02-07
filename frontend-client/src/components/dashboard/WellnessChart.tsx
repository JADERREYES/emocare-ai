import React from 'react';

export default function WellnessChart() {
  const data = [65, 70, 68, 75, 72, 80, 85];
  const labels = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  
  const maxValue = Math.max(...data);

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Tu Bienestar esta Semana</h2>
        <span className="text-2xl font-bold text-blue-600">{data[data.length - 1]}%</span>
      </div>
      <div className="flex items-end h-40 space-x-2">
        {data.map((value, index) => (
          <div key={index} className="flex-1 flex flex-col items-center">
            <div className="text-xs text-gray-500 mb-1">{labels[index]}</div>
            <div
              className="w-8 bg-gradient-to-t from-blue-400 to-blue-600 rounded-t-lg transition-all duration-300 hover:opacity-80"
              style={{ height: `${(value / maxValue) * 100}%` }}
            />
            <div className="text-xs font-medium mt-1">{value}%</div>
          </div>
        ))}
      </div>
      <div className="mt-4 pt-4 border-t">
        <div className="flex justify-between text-sm">
          <span className="text-green-600">↑ Mejora del 15%</span>
          <span className="text-gray-500">vs. semana pasada</span>
        </div>
      </div>
    </div>
  );
}
