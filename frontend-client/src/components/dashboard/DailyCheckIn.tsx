import React, { useState } from 'react';

export default function DailyCheckIn() {
  const [checkedIn, setCheckedIn] = useState(false);
  const [mood, setMood] = useState('neutral');

  const handleCheckIn = () => {
    setCheckedIn(true);
    // Aquí iría la lógica para guardar el check-in
  };

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <h2 className="text-lg font-semibold mb-4">Check-in Diario</h2>
      {!checkedIn ? (
        <div className="space-y-4">
          <div>
            <p className="text-sm text-gray-600 mb-2">¿Cómo te sientes hoy?</p>
            <div className="flex space-x-2">
              {['😢', '😔', '😐', '🙂', '😊'].map((emoji, index) => (
                <button
                  key={index}
                  onClick={() => setMood(emoji)}
                  className={`text-2xl p-2 rounded-full ${mood === emoji ? 'bg-blue-100' : 'hover:bg-gray-100'}`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
          <button
            onClick={handleCheckIn}
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
          >
            Completar Check-in
          </button>
        </div>
      ) : (
        <div className="text-center py-4">
          <div className="text-4xl mb-2">🎉</div>
          <p className="text-gray-700">¡Check-in completado!</p>
          <p className="text-sm text-gray-500">Gracias por cuidar de tu bienestar</p>
        </div>
      )}
    </div>
  );
}
