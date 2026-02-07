import React from 'react';

export default function AdminHeader() {
  return (
    <header className="bg-white border-b h-16 fixed top-0 right-0 left-64 z-10">
      <div className="h-full px-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Dashboard</h2>
          <p className="text-sm text-gray-500">Bienvenido al panel de administración</p>
        </div>
        
        <div className="flex items-center space-x-4">
          <button className="p-2 hover:bg-gray-100 rounded-lg">
            <span className="text-xl">🔔</span>
          </button>
          <button className="p-2 hover:bg-gray-100 rounded-lg">
            <span className="text-xl">⚙️</span>
          </button>
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
            <span className="text-white font-medium">A</span>
          </div>
        </div>
      </div>
    </header>
  );
}
