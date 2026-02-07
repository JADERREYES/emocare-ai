'use client';

import React, { useState } from 'react';
import { useTheme } from './ThemeProvider';

const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊', active: true },
    { id: 'users', label: 'Usuarios', icon: '👥', badge: 127 },
    { id: 'chats', label: 'Chats en Vivo', icon: '💬', badge: 42 },
    { id: 'analytics', label: 'Analítica', icon: '📈' },
    { id: 'payments', label: 'Pagos', icon: '💰', badge: 15 },
    { id: 'content', label: 'Contenido', icon: '📚' },
    { id: 'settings', label: 'Configuración', icon: '⚙️' },
    { id: 'support', label: 'Soporte', icon: '🆘' },
];

export function Sidebar() {
    const { theme } = useTheme();
    const [activeItem, setActiveItem] = useState('dashboard');

    return (
        <aside className={`hidden md:flex flex-col w-64 border-r ${theme === 'dark' ? 'bg-gray-900 border-gray-800' : 'bg-gray-50 border-gray-200'}`}>
            <div className="p-6">
                <div className="mb-8">
                    <h2 className="text-lg font-semibold mb-2">Navegación</h2>
                    <p className="text-sm opacity-70">Gestiona tu plataforma</p>
                </div>

                <nav className="space-y-1">
                    {menuItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveItem(item.id)}
                            className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-all ${activeItem === item.id
                                    ? theme === 'dark'
                                        ? 'bg-gray-800 text-white shadow'
                                        : 'bg-white text-gray-900 shadow'
                                    : theme === 'dark'
                                        ? 'text-gray-300 hover:bg-gray-800'
                                        : 'text-gray-600 hover:bg-gray-100'
                                }`}
                        >
                            <div className="flex items-center space-x-3">
                                <span className="text-lg">{item.icon}</span>
                                <span>{item.label}</span>
                            </div>

                            {item.badge && (
                                <span className={`px-2 py-1 text-xs rounded-full ${theme === 'dark'
                                        ? 'bg-blue-500/20 text-blue-400'
                                        : 'bg-blue-100 text-blue-600'
                                    }`}>
                                    {item.badge}
                                </span>
                            )}

                            {item.active && (
                                <span className="w-2 h-2 rounded-full bg-green-500"></span>
                            )}
                        </button>
                    ))}
                </nav>

                <div className={`mt-12 p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white shadow'}`}>
                    <h3 className="text-sm font-medium mb-3">Estado del Sistema</h3>
                    <div className="space-y-3">
                        <div className="flex justify-between items-center">
                            <span className="text-sm">API Status</span>
                            <span className="px-2 py-1 text-xs bg-green-500/20 text-green-400 rounded">Operativo</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-sm">MongoDB</span>
                            <span className="px-2 py-1 text-xs bg-green-500/20 text-green-400 rounded">Conectado</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-sm">OpenAI</span>
                            <span className="px-2 py-1 text-xs bg-yellow-500/20 text-yellow-400 rounded">Limitado</span>
                        </div>
                    </div>
                </div>

                <div className="mt-6 text-center">
                    <p className="text-xs opacity-50">EmoCare AI v1.0.0</p>
                    <p className="text-xs opacity-50 mt-1">© 2024 Todos los derechos reservados</p>
                </div>
            </div>
        </aside>
    );
}