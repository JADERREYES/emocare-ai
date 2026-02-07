"use client";

import { useEffect, useState, useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useWellness } from '@/hooks/useWellness';
import {
  Brain,
  Heart,
  TrendingUp,
  Clock,
  Calendar,
  Moon,
  Sun,
  Cloud,
  Zap,
  Bell,
  Target,
  Activity,
  Shield,
  Sparkles
} from 'lucide-react';
import WellnessChart from '@/components/dashboard/WellnessChart';
import DailyCheckIn from '@/components/dashboard/DailyCheckIn';
import RecommendedActivities from '@/components/dashboard/RecommendedActivities';
import MoodTracker from '@/components/dashboard/MoodTracker';
import ProgressStats from '@/components/dashboard/ProgressStats';
import QuickActions from '@/components/dashboard/QuickActions';

export default function HomePage() {
  const { user, isLoading: authLoading } = useAuth();
  const { wellnessScore, emotionalState, streakDays, lastCheckIn, isLoading: wellnessLoading } = useWellness();
  const [timeOfDay, setTimeOfDay] = useState<'morning' | 'afternoon' | 'evening' | 'night'>('morning');
  const [isClient, setIsClient] = useState(false);

  // Determinar momento del día
  useEffect(() => {
    setIsClient(true);
    const hour = new Date().getHours();
    if (hour < 12) setTimeOfDay('morning');
    else if (hour < 18) setTimeOfDay('afternoon');
    else if (hour < 22) setTimeOfDay('evening');
    else setTimeOfDay('night');
  }, []);

  // Saludo personalizado
  const greeting = useMemo(() => {
    const greetings = {
      morning: { text: 'Buenos días', icon: Sun, color: 'text-yellow-500', bgColor: 'bg-yellow-100' },
      afternoon: { text: 'Buenas tardes', icon: Sun, color: 'text-orange-500', bgColor: 'bg-orange-100' },
      evening: { text: 'Buenas noches', icon: Moon, color: 'text-indigo-500', bgColor: 'bg-indigo-100' },
      night: { text: 'Buenas noches', icon: Moon, color: 'text-purple-500', bgColor: 'bg-purple-100' },
    };
    return greetings[timeOfDay];
  }, [timeOfDay]);

  // Estado emocional con colores
  const emotionalStateConfig = useMemo(() => {
    if (!emotionalState) return { label: 'Sin datos', color: 'text-gray-600', bgColor: 'bg-gray-100' };

    const states = {
      high: { label: 'Excelente', color: 'text-green-600', bgColor: 'bg-green-100', emoji: '🎉' },
      medium: { label: 'Estable', color: 'text-yellow-600', bgColor: 'bg-yellow-100', emoji: '🙂' },
      low: { label: 'Necesita atención', color: 'text-red-600', bgColor: 'bg-red-100', emoji: '💙' }
    };
    return states[emotionalState];
  }, [emotionalState]);

  const GreetingIcon = greeting.icon;

  // Formatear fecha del último check-in
  const formattedLastCheckIn = useMemo(() => {
    if (!lastCheckIn) return 'Aún no has hecho check-in hoy';

    const date = new Date(lastCheckIn);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return `Hoy a las ${date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`;
    } else if (date.toDateString() === yesterday.toDateString()) {
      return `Ayer a las ${date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`;
    } else {
      return date.toLocaleDateString('es-ES', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  }, [lastCheckIn]);

  // Calcular porcentaje de progreso
  const calculateProgress = useMemo(() => {
    if (wellnessScore === null || wellnessScore === undefined) return 0;
    return wellnessScore;
  }, [wellnessScore]);

  // Loading state
  if (authLoading || wellnessLoading || !isClient) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-gray-600">Cargando tu dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-7xl mx-auto">
      {/* Header con saludo */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className={`p-3 rounded-full ${greeting.bgColor}`}>
              <GreetingIcon className={`w-6 h-6 ${greeting.color}`} />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
                {greeting.text}, <span className="text-blue-600">{user?.name?.split(' ')[0] || 'Usuario'}</span>!
              </h1>
              <p className="text-gray-600">
                {timeOfDay === 'morning' ? 'Que tengas un excelente día' :
                  timeOfDay === 'afternoon' ? 'Espero que tu tarde vaya bien' :
                    timeOfDay === 'evening' ? 'Espero que tengas una buena noche' :
                      'Espero que descanses bien'}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-right">
              <div className="text-sm text-gray-500">Racha actual</div>
              <div className="text-2xl font-bold text-blue-600 flex items-center">
                {streakDays} días
                <Fire className="w-6 h-6 ml-2 text-orange-500" />
              </div>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center shadow-lg">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Grid principal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Columna 1: Wellness y Estado */}
        <div className="lg:col-span-2 space-y-6">
          {/* Tarjeta de Wellness Score */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  Tu Bienestar Emocional
                </h2>
                <p className="text-gray-600">
                  Estado actual y tendencia
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <div className={`px-4 py-2 rounded-full text-sm font-medium ${emotionalStateConfig.bgColor} ${emotionalStateConfig.color}`}>
                  <span className="mr-2">{emotionalStateConfig.emoji}</span>
                  {emotionalStateConfig.label}
                </div>
              </div>
            </div>

            <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-8">
              <div className="text-center">
                <div className="text-5xl font-bold text-gray-800 mb-2">
                  {wellnessScore ?? '--'}
                  <span className="text-2xl text-gray-500">/100</span>
                </div>
                <div className="text-gray-600">Puntuación actual</div>
              </div>

              <div className="relative">
                <div className="w-40 h-40">
                  {/* Círculo de progreso */}
                  <svg className="w-full h-full" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="45"
                      fill="none"
                      stroke="#e5e7eb"
                      strokeWidth="10"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="45"
                      fill="none"
                      stroke={
                        wellnessScore >= 70 ? '#10b981' :
                          wellnessScore >= 40 ? '#f59e0b' : '#ef4444'
                      }
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={`${(calculateProgress / 100) * 283} 283`}
                      transform="rotate(-90 50 50)"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="38"
                      fill="white"
                    />
                  </svg>
                </div>

                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className={`text-xl font-bold ${wellnessScore >= 70 ? 'text-green-600' :
                      wellnessScore >= 40 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                      {wellnessScore >= 70 ? 'Excelente' :
                        wellnessScore >= 40 ? 'Estable' :
                          wellnessScore !== null ? 'Necesita atención' : 'Sin datos'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-center">
                <div className="text-3xl font-bold text-gray-800 mb-2 flex items-center justify-center">
                  {wellnessScore !== null && (
                    <>
                      {wellnessScore > 50 ? '+' : ''}{Math.floor((wellnessScore - 50) / 10) * 5}%
                      <TrendingUp className={`w-6 h-6 ml-2 ${wellnessScore > 50 ? 'text-green-500' : 'text-red-500'}`} />
                    </>
                  )}
                </div>
                <div className="text-gray-600">vs semana pasada</div>
              </div>
            </div>

            {/* Gráfico de tendencia */}
            <WellnessChart />
          </div>

          {/* Check-in Diario */}
          <DailyCheckIn />

          {/* Actividades Recomendadas */}
          <RecommendedActivities />
        </div>

        {/* Columna 2: Sidebar */}
        <div className="space-y-6">
          {/* Rastreador de Estado de Ánimo */}
          <MoodTracker />

          {/* Estadísticas de Progreso */}
          <ProgressStats />

          {/* Acciones Rápidas */}
          <QuickActions />

          {/* Recordatorio */}
          <div className="bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex items-center space-x-3 mb-4">
              <Bell className="w-6 h-6" />
              <h3 className="font-bold">Recordatorio Diario</h3>
            </div>

            <p className="mb-4 text-blue-50">
              {formattedLastCheckIn}
            </p>

            <button className="w-full bg-white text-blue-600 font-semibold py-3 rounded-lg hover:bg-blue-50 transition-colors focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-blue-500">
              {lastCheckIn ? 'Actualizar Estado' : 'Hacer Check-in'}
            </button>
          </div>
        </div>
      </div>

      {/* Sección de Insights */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-800">
            Insights de tu Bienestar
          </h2>
          <Sparkles className="w-6 h-6 text-blue-500" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 hover:border-blue-200 transition-colors">
            <div className="flex items-center space-x-3 mb-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Brain className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-800">Patrones de Sueño</h3>
            </div>
            <p className="text-gray-600 text-sm">
              Tu calidad de sueño ha mejorado un 15% esta semana. ¡Sigue así!
            </p>
            <div className="mt-3 flex items-center text-xs text-blue-600">
              <Activity className="w-4 h-4 mr-1" />
              Tendencias positivas
            </div>
          </div>

          <div className="p-4 bg-green-50 rounded-xl border border-green-100 hover:border-green-200 transition-colors">
            <div className="flex items-center space-x-3 mb-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Heart className="w-5 h-5 text-green-600" />
              </div>
              <h3 className="font-semibold text-gray-800">Gestión del Estrés</h3>
            </div>
            <p className="text-gray-600 text-sm">
              Los niveles de estrés están en su punto más bajo del mes. Excelente trabajo.
            </p>
            <div className="mt-3 flex items-center text-xs text-green-600">
              <Shield className="w-4 h-4 mr-1" />
              Resiliencia mejorada
            </div>
          </div>

          <div className="p-4 bg-purple-50 rounded-xl border border-purple-100 hover:border-purple-200 transition-colors">
            <div className="flex items-center space-x-3 mb-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Target className="w-5 h-5 text-purple-600" />
              </div>
              <h3 className="font-semibold text-gray-800">Productividad</h3>
            </div>
            <p className="text-gray-600 text-sm">
              Alta correlación entre ejercicio matutino y productividad (+40%).
            </p>
            <div className="mt-3 flex items-center text-xs text-purple-600">
              <Zap className="w-4 h-4 mr-1" />
              Energía optimizada
            </div>
          </div>
        </div>
      </div>

      {/* Estadísticas adicionales */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 shadow border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Tiempo meditado</p>
              <p className="text-2xl font-bold text-gray-800">45 min</p>
            </div>
            <Clock className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Check-ins esta semana</p>
              <p className="text-2xl font-bold text-gray-800">5/7</p>
            </div>
            <Calendar className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Estado de ánimo promedio</p>
              <p className="text-2xl font-bold text-gray-800">7.8</p>
            </div>
            <Cloud className="w-8 h-8 text-purple-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Sesiones de respiración</p>
              <p className="text-2xl font-bold text-gray-800">12</p>
            </div>
            <Activity className="w-8 h-8 text-orange-500" />
          </div>
        </div>
      </div>
    </div>
  );
}

// Componente Fire Icon personalizado
const Fire = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 22c4.97 0 9-4.03 9-9 0-4.97-4.03-9-9-9s-9 4.03-9 9 4.03 9 9 9zm0-16c3.87 0 7 3.13 7 7 0 3.87-3.13 7-7 7s-7-3.13-7-7 3.13-7 7-7z" />
    <path d="M12 18c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm0-8c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3z" />
  </svg>
);