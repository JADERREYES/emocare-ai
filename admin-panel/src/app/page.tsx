'use client';

import { useEffect, useState } from 'react';
import { Activity, Users, Shield, Zap, Cpu, Brain, Heart, Target } from 'lucide-react';

interface User {
  id: string;
  name: string;
  emotion: string;
  progress: string;
  streak: string;
  status: 'ACTIVE' | 'INACTIVE';
}

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color: 'cyan' | 'purple' | 'green' | 'yellow' | 'pink' | 'red' | 'blue' | 'indigo';
  subtitle?: string;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    liveSessions: 0,
    totalUsers: '1.2k',
    safetyLevel: 'MAX',
    revenue: '$4.2k',
    neuralActivity: '87%',
    emotionalBalance: '92%',
    progressRate: '↑18%',
    focusLevel: 'DEEP'
  });

  const [logs, setLogs] = useState([
    '[23:59:45] NEURAL_NET: Consciousness matrix stabilized',
    '[23:59:50] EMOTION_ENGINE: All frequencies nominal',
    '[00:00:00] SYSTEM_CORE: Admin panel online • Protocol: CYBERPUNK_v2',
    '[00:00:05] DATALINK: MongoDB Atlas synchronized',
    '[00:00:10] SECURITY: Firewall active • Threat level: 0%',
    '[00:00:15] AI_CORE: EmoCare neural network primed',
    '[00:00:20] WEBSOCKET: Real-time stream established',
    '[00:00:25] CRYPTO: Payment gateway secure'
  ]);

  const [users, setUsers] = useState<User[]>([
    { id: 'U-7342', name: 'ALEX_RIVERS', emotion: 'CALM', progress: '94%', streak: '7d', status: 'ACTIVE' },
    { id: 'U-8916', name: 'SAM_CRYPT', emotion: 'FOCUSED', progress: '87%', streak: '21d', status: 'ACTIVE' },
    { id: 'U-4523', name: 'NOVA_ZEN', emotion: 'PEACEFUL', progress: '96%', streak: '14d', status: 'ACTIVE' },
    { id: 'U-1678', name: 'KAI_SYNTH', emotion: 'ENERGIZED', progress: '82%', streak: '3d', status: 'ACTIVE' }
  ]);

  useEffect(() => {
    // Simular actualizaciones en tiempo real
    const interval = setInterval(() => {
      setLogs(prev => {
        const now = new Date();
        const timeString = now.toLocaleTimeString('en-US', {
          hour12: false,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        });
        const newLog = `[${timeString}] NEURAL_FEED: Processing ${Math.floor(Math.random() * 100)} emotional data points`;
        return [newLog, ...prev.slice(0, 7)];
      });
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  // Incrementar sesiones vivas cada 5 segundos
  useEffect(() => {
    const sessionInterval = setInterval(() => {
      setStats(prev => ({
        ...prev,
        liveSessions: Math.floor(Math.random() * 50) + 20
      }));
    }, 5000);

    return () => clearInterval(sessionInterval);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-black to-gray-900 text-white p-4 md:p-6 lg:p-8 font-mono">
      {/* HEADER CYBERPUNK */}
      <div className="mb-8 border-b border-cyan-500/30 pb-4 md:pb-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tighter bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
              EMO<span className="text-white">CARE</span>_AI
            </h1>
            <p className="text-cyan-300/70 text-sm mt-2 flex items-center gap-2">
              <span className="flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
              </span>
              SYSTEM_STATUS: <span className="text-green-400 font-bold">OPERATIONAL</span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-400">NEURAL_ADMIN v2.7.4</p>
            <p className="text-xs text-cyan-300">{new Date().toLocaleTimeString()}</p>
          </div>
        </div>
      </div>

      {/* STATS GRID CYBERPUNK */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 md:mb-8">
        <StatCard
          label="LIVE_SESSIONS"
          value={stats.liveSessions}
          icon={<Activity className="text-cyan-400 h-5 w-5" />}
          color="cyan"
          subtitle="NEURAL_CONNECTIONS"
        />
        <StatCard
          label="TOTAL_USERS"
          value={stats.totalUsers}
          icon={<Users className="text-purple-400 h-5 w-5" />}
          color="purple"
          subtitle="CONSCIOUSNESS_NODES"
        />
        <StatCard
          label="SAFETY_LEVEL"
          value={stats.safetyLevel}
          icon={<Shield className="text-green-400 h-5 w-5" />}
          color="green"
          subtitle="PSYCHOLOGICAL_SHIELD"
        />
        <StatCard
          label="REVENUE_STREAM"
          value={stats.revenue}
          icon={<Zap className="text-yellow-400 h-5 w-5" />}
          color="yellow"
          subtitle="CRYPTO_FLOW"
        />
      </div>

      {/* SEGUNDA FILA DE STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 md:mb-8">
        <StatCard
          label="NEURAL_ACTIVITY"
          value={stats.neuralActivity}
          icon={<Cpu className="text-pink-400 h-5 w-5" />}
          color="pink"
          subtitle="AI_PROCESSING"
        />
        <StatCard
          label="EMOTIONAL_BALANCE"
          value={stats.emotionalBalance}
          icon={<Heart className="text-red-400 h-5 w-5" />}
          color="red"
          subtitle="WELLNESS_INDEX"
        />
        <StatCard
          label="PROGRESS_RATE"
          value={stats.progressRate}
          icon={<Target className="text-blue-400 h-5 w-5" />}
          color="blue"
          subtitle="GROWTH_TRAJECTORY"
        />
        <StatCard
          label="FOCUS_LEVEL"
          value={stats.focusLevel}
          icon={<Brain className="text-indigo-400 h-5 w-5" />}
          color="indigo"
          subtitle="COGNITIVE_STATE"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        {/* TERMINAL LOGS */}
        <div className="lg:col-span-2 space-y-4 md:space-y-6">
          <div className="bg-black/70 border border-cyan-900/50 rounded-xl p-4 md:p-5 backdrop-blur-sm">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-2">
              <h2 className="text-lg md:text-xl font-bold text-cyan-300 flex items-center gap-2">
                <span className="text-green-400">▸</span> SYSTEM_TERMINAL
              </h2>
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
              </div>
            </div>
            <div className="h-48 md:h-64 overflow-y-auto bg-black/50 p-3 md:p-4 rounded-lg border border-gray-800 font-mono text-xs md:text-sm">
              {logs.map((log, idx) => (
                <div key={idx} className="py-1">
                  <span className="text-cyan-400">$ </span>
                  <span className={
                    log.includes('ERROR') ? 'text-red-400' :
                      log.includes('SECURITY') ? 'text-yellow-400' :
                        log.includes('AI_CORE') ? 'text-purple-400' :
                          'text-green-400'
                  }>
                    {log}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-col sm:flex-row items-center gap-2">
              <span className="text-cyan-400 animate-pulse">▸</span>
              <input
                type="text"
                placeholder="Type admin command..."
                className="flex-1 w-full bg-black/50 border border-cyan-900 rounded px-3 md:px-4 py-2 text-xs md:text-sm font-mono"
                disabled
              />
              <button className="w-full sm:w-auto px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 rounded text-xs md:text-sm font-bold">
                EXECUTE
              </button>
            </div>
          </div>

          {/* LIVE USER NODES */}
          <div className="mt-4 md:mt-6">
            <h3 className="text-lg md:text-xl font-bold text-white mb-4 flex items-center gap-2">
              <span className="text-green-400 animate-pulse">●</span> LIVE_CONSCIOUSNESS_NODES
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
              {users.map(user => (
                <div key={user.id} className="bg-gradient-to-br from-gray-900/80 to-black/80 border border-gray-800 rounded-xl p-4 md:p-5 hover:border-cyan-700 transition-all">
                  <div className="flex flex-col sm:flex-row justify-between items-start mb-3 gap-2">
                    <div>
                      <h4 className="font-bold text-base md:text-lg">{user.name}</h4>
                      <p className="text-xs text-gray-400 font-mono">ID: {user.id}</p>
                    </div>
                    <span className={`px-2 md:px-3 py-1 rounded-full text-xs font-bold ${user.status === 'ACTIVE' ? 'bg-green-900/50 text-green-400' : 'bg-yellow-900/50 text-yellow-400'
                      }`}>
                      {user.status}
                    </span>
                  </div>
                  <div className="space-y-2 md:space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-400 text-xs md:text-sm">EMOTION:</span>
                      <span className={`font-bold text-xs md:text-sm ${user.emotion === 'CALM' ? 'text-blue-400' :
                        user.emotion === 'FOCUSED' ? 'text-cyan-400' :
                          user.emotion === 'PEACEFUL' ? 'text-green-400' :
                            'text-yellow-400'
                        }`}>
                        {user.emotion}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400 text-xs md:text-sm">PROGRESS:</span>
                      <span className="text-white font-bold text-xs md:text-sm">{user.progress}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400 text-xs md:text-sm">STREAK:</span>
                      <span className="text-yellow-400 font-bold text-xs md:text-sm">{user.streak}</span>
                    </div>
                    <div className="h-1.5 md:h-2 bg-gray-800 rounded-full overflow-hidden mt-2">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 transition-all duration-500"
                        style={{ width: user.progress }}
                      ></div>
                    </div>
                  </div>
                  <button className="w-full mt-3 md:mt-4 py-2 bg-gradient-to-r from-gray-800 to-black border border-gray-700 rounded-lg text-xs md:text-sm font-bold hover:border-cyan-600 transition">
                    ACCESS_NEURAL_FEED
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* SIDEBAR - ALERTS Y CONTROLES */}
        <div className="space-y-4 md:space-y-6">
          {/* ALERTAS */}
          <div className="bg-gradient-to-b from-red-900/30 to-black/70 border border-red-800/50 rounded-xl p-4 md:p-5">
            <h3 className="text-lg md:text-xl font-bold text-red-400 mb-4 flex items-center gap-2">
              <span className="animate-pulse">⚠</span> CRISIS_ALERTS
            </h3>
            <div className="space-y-3">
              <div className="text-center py-6 md:py-8">
                <div className="text-3xl md:text-4xl mb-2">✓</div>
                <p className="text-green-400 font-bold text-base md:text-lg">ALL SYSTEMS STABLE</p>
                <p className="text-gray-400 text-xs md:text-sm mt-2">No critical alerts detected</p>
              </div>
            </div>
          </div>

          {/* CONTROLES */}
          <div className="bg-gradient-to-b from-cyan-900/20 to-black/50 border border-cyan-800/30 rounded-xl p-4 md:p-5">
            <h3 className="text-lg md:text-xl font-bold text-cyan-300 mb-4">NEURAL_CONTROLS</h3>
            <div className="space-y-2 md:space-y-3">
              <button className="w-full py-2 md:py-3 bg-gradient-to-r from-cyan-700/50 to-blue-700/50 border border-cyan-700 rounded-lg font-bold hover:bg-cyan-800/70 transition text-xs md:text-sm">
                SCAN_EMOTIONAL_MATRIX
              </button>
              <button className="w-full py-2 md:py-3 bg-gradient-to-r from-purple-700/50 to-pink-700/50 border border-purple-700 rounded-lg font-bold hover:bg-purple-800/70 transition text-xs md:text-sm">
                ACTIVATE_GHOST_MODE
              </button>
              <button className="w-full py-2 md:py-3 bg-gradient-to-r from-green-700/50 to-emerald-700/50 border border-green-700 rounded-lg font-bold hover:bg-green-800/70 transition text-xs md:text-sm">
                SEND_NEURAL_NUDGE
              </button>
              <button className="w-full py-2 md:py-3 bg-gradient-to-r from-gray-800 to-black border border-gray-700 rounded-lg font-bold hover:border-cyan-600 transition text-xs md:text-sm">
                ACCESS_RAW_DATASTREAM
              </button>
            </div>
          </div>

          {/* INFO */}
          <div className="bg-black/40 border border-gray-800 rounded-xl p-4 md:p-5">
            <h3 className="text-base md:text-lg font-bold text-gray-300 mb-3">SYSTEM_INFO</h3>
            <div className="space-y-1.5 md:space-y-2 text-xs md:text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">UPTIME:</span>
                <span className="text-white">7d 14h 22m</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">AI_MODEL:</span>
                <span className="text-cyan-300">EMOCARE_NET_v3</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">DATA_PROCESSED:</span>
                <span className="text-white">4.2 TB</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">LATENCY:</span>
                <span className="text-green-400">12ms</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, color, subtitle }: StatCardProps) {
  const colorClasses = {
    cyan: 'border-cyan-500/30 bg-gradient-to-br from-cyan-900/20 to-black/50',
    purple: 'border-purple-500/30 bg-gradient-to-br from-purple-900/20 to-black/50',
    green: 'border-green-500/30 bg-gradient-to-br from-green-900/20 to-black/50',
    yellow: 'border-yellow-500/30 bg-gradient-to-br from-yellow-900/20 to-black/50',
    pink: 'border-pink-500/30 bg-gradient-to-br from-pink-900/20 to-black/50',
    red: 'border-red-500/30 bg-gradient-to-br from-red-900/20 to-black/50',
    blue: 'border-blue-500/30 bg-gradient-to-br from-blue-900/20 to-black/50',
    indigo: 'border-indigo-500/30 bg-gradient-to-br from-indigo-900/20 to-black/50',
  };

  const gradientColors = {
    cyan: 'from-cyan-500 to-cyan-700',
    purple: 'from-purple-500 to-purple-700',
    green: 'from-green-500 to-green-700',
    yellow: 'from-yellow-500 to-yellow-700',
    pink: 'from-pink-500 to-pink-700',
    red: 'from-red-500 to-red-700',
    blue: 'from-blue-500 to-blue-700',
    indigo: 'from-indigo-500 to-indigo-700',
  };

  return (
    <div className={`p-4 md:p-5 rounded-xl border ${colorClasses[color]} backdrop-blur-sm`}>
      <div className="flex justify-between items-start mb-2 md:mb-3">
        <div>
          <p className="text-xs text-gray-400 uppercase tracking-wider">{label}</p>
          <p className="text-xl md:text-2xl font-bold mt-1">{value}</p>
          {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
        </div>
        <div className="opacity-70">
          {icon}
        </div>
      </div>
      <div className="h-1 bg-black/50 rounded-full overflow-hidden">
        <div className={`h-full bg-gradient-to-r ${gradientColors[color]}`}></div>
      </div>
    </div>
  );
}