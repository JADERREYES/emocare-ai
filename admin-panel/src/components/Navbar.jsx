'use client';

import React from 'react';
import { useTheme } from './ThemeProvider';

export function Navbar() {
    const { theme, toggleTheme } = useTheme();

    return (
        <nav className={`sticky top-0 z-50 border-b ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} px-6 py-4 shadow-sm`}>
            <div className="flex justify-between items-center">
                <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-purple-600 to-blue-500 flex items-center justify-center">
                            <span className="text-white font-bold text-lg">🧠</span>
                        </div>
                        <div>
                            <h1 className="text-xl font-bold">EmoCare AI</h1>
                            <p className="text-sm opacity-70">Panel de Administración</p>
                        </div>
                    </div>

                    <div className="hidden md:flex items-center space-x-2">
                        <span className="px-3 py-1 bg-green-500/20 text-green-400 text-xs rounded-full border border-green-500/30">
                            ✅ Sistema Activo
                        </span>
                        <span className="px-3 py-1 bg-blue-500/20 text-blue-400 text-xs rounded-full border border-blue-500/30">
                            🚀 v1.0.0
                        </span>
                    </div>
                </div>

                <div className="flex items-center space-x-4">
                    <button
                        onClick={toggleTheme}
                        className={`p-2 rounded-lg ${theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-100 hover:bg-gray-200'}`}
                        title="Cambiar tema"
                    >
                        {theme === 'dark' ? '🌙' : '☀️'}
                    </button>

                    <div className="hidden md:flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500"></div>
                        <div>
                            <p className="text-sm font-medium">Administrador</p>
                            <p className="text-xs opacity-70">admin@emocare.com</p>
                        </div>
                    </div>

                    <button className="p-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                    </button>
                </div>
            </div>
        </nav>
    );
}