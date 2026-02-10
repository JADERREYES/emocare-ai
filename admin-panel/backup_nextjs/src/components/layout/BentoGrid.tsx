import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Bell, Server, Users, Zap, Shield } from 'lucide-react';

// Interfaces dummy para que compile
interface SystemMetrics {
    activeUsers: number;
    cpuLoad: number;
    memoryUsage: number;
    requestsPerSecond: number;
}

// Componente dummy DataTile
const DataTile = ({ id, data }: any) => (
    <div className="h-full w-full bg-gray-900/50 border border-gray-800 rounded-2xl p-4 hover:border-cyan-500/50 transition-colors">
        <h3 className="text-gray-400 text-sm uppercase font-bold mb-2">{id}</h3>
        <div className="text-2xl text-white font-mono">
            {id === 'kpis' ? '98%' : 'Active'}
        </div>
    </div>
);

const GRID_LAYOUTS = [
    { id: 'nucleus', colSpan: 2, rowSpan: 2, priority: 0 },
    { id: 'alerts', colSpan: 1, rowSpan: 1, priority: 1 },
    { id: 'kpis', colSpan: 1, rowSpan: 1, priority: 2 },
    { id: 'heatmap', colSpan: 2, rowSpan: 1, priority: 3 },
];

export function BentoGrid({ systemData }: { systemData?: SystemMetrics }) {
    const [activeTile, setActiveTile] = useState<string | null>(null);

    return (
        <div className="min-h-screen bg-gray-950 p-4 md:p-8">
            <header className="mb-8 flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
                        Núcleo Viviente
                    </h1>
                    <p className="text-gray-400">EmoCare AI • Monitor de Sistema</p>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 auto-rows-[180px]">
                {GRID_LAYOUTS.map((tile) => (
                    <motion.div
                        key={tile.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className={`relative rounded-2xl overflow-hidden ${tile.colSpan === 2 ? 'md:col-span-2' : ''
                            } ${tile.rowSpan === 2 ? 'md:row-span-2' : ''}`}
                        onMouseEnter={() => setActiveTile(tile.id)}
                        onMouseLeave={() => setActiveTile(null)}
                    >
                        <DataTile id={tile.id} data={systemData} />
                    </motion.div>
                ))}
            </div>
        </div>
    );
}