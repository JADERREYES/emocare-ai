'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Activity, Users, AlertTriangle, Cpu, Terminal, Database, Upload, FileText, CheckCircle, Loader2 } from 'lucide-react';

// --- TIPOS ---
type SystemState = 'stable' | 'alert' | 'critical' | 'learning';

// --- COMPONENTES INTEGRADOS (Para evitar errores de importación) ---

// 1. Núcleo Visual (Simulación CSS/SVG para no depender de Three.js si falla)
const LivingNucleusSimple = ({ state }: { state: SystemState }) => {
    const colors = {
        stable: 'bg-cyan-500 shadow-cyan-500/50',
        alert: 'bg-yellow-500 shadow-yellow-500/50',
        critical: 'bg-red-600 shadow-red-600/50',
        learning: 'bg-purple-600 shadow-purple-600/50',
    };

    return (
        <div className="relative flex items-center justify-center h-64 w-64 md:h-96 md:w-96">
            {/* Núcleo Central */}
            <div className={`w-32 h-32 md:w-48 md:h-48 rounded-full blur-xl animate-pulse ${colors[state]} transition-colors duration-1000`}></div>
            <div className={`absolute w-24 h-24 md:w-36 md:h-36 rounded-full bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl`}></div>

            {/* Anillos orbitales */}
            <div className="absolute w-48 h-48 md:w-72 md:h-72 rounded-full border border-white/10 animate-[spin_10s_linear_infinite]"></div>
            <div className="absolute w-56 h-56 md:w-80 md:h-80 rounded-full border border-white/5 animate-[spin_15s_linear_infinite_reverse]"></div>
        </div>
    );
};

// 2. Tarjeta Flotante (KPI)
const FloatingStat = ({ label, value, icon: Icon, color, delay }: any) => (
    <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay }}
        className="bg-slate-900/60 backdrop-blur-md border border-slate-800 p-4 rounded-xl flex items-center gap-4 hover:border-slate-600 transition-colors"
    >
        <div className={`p-3 rounded-lg bg-${color}-500/20 text-${color}-400`}>
            <Icon className="w-6 h-6" />
        </div>
        <div>
            <p className="text-slate-400 text-xs uppercase tracking-wider">{label}</p>
            <p className="text-2xl font-bold text-white font-mono">{value}</p>
        </div>
    </motion.div>
);

// 3. Cargador de Documentos
const KnowledgeUploader = () => {
    const [uploading, setUploading] = useState(false);

    return (
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 backdrop-blur-sm">
            <div className="flex items-center gap-3 mb-4">
                <Database className="w-5 h-5 text-purple-400" />
                <h3 className="text-white font-bold">Alimentar IA</h3>
            </div>

            <div className="border-2 border-dashed border-slate-700 rounded-lg p-6 text-center hover:bg-slate-800/50 transition cursor-pointer">
                <Upload className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                <p className="text-sm text-slate-300">Arrastra documentos PDF/Word</p>
            </div>

            <button
                onClick={() => { setUploading(true); setTimeout(() => setUploading(false), 2000); }}
                className="w-full mt-4 bg-purple-600 hover:bg-purple-700 text-white py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition"
            >
                {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                {uploading ? 'Procesando...' : 'Ingestar Datos'}
            </button>
        </div>
    );
};

// --- DASHBOARD PRINCIPAL ---
export default function AdminDashboard() {
    const [systemState, setSystemState] = useState<SystemState>('stable');
    const [message, setMessage] = useState("Sistemas nominales. Monitoreando actividad neuronal.");

    // Simulación de cambio de estados
    useEffect(() => {
        const states: SystemState[] = ['stable', 'alert', 'learning', 'critical'];
        const messages = {
            stable: "Sistemas nominales. Monitoreando actividad.",
            alert: "Detectado aumento inusual en ansiedad de usuarios.",
            learning: "Procesando nuevos documentos de psicología cognitiva.",
            critical: "¡ALERTA! Múltiples reportes de crisis detectados."
        };

        let i = 0;
        const interval = setInterval(() => {
            const nextState = states[i];
            setSystemState(nextState);
            // @ts-ignore
            setMessage(messages[nextState]);
            i = (i + 1) % states.length;
        }, 8000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="min-h-screen bg-black text-white overflow-hidden relative font-sans">
            {/* Fondo Grid */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>

            <main className="relative z-10 container mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-screen content-center">

                {/* COLUMNA IZQUIERDA: KPIs */}
                <div className="lg:col-span-3 flex flex-col gap-4 justify-center order-2 lg:order-1">
                    <FloatingStat label="Usuarios Activos" value="1,204" icon={Users} color="cyan" delay={0.1} />
                    <FloatingStat label="Nivel de Estrés" value="34%" icon={Activity} color="green" delay={0.2} />
                    <FloatingStat label="Alertas" value="3" icon={AlertTriangle} color="red" delay={0.3} />
                    <FloatingStat label="CPU Neuronal" value="89%" icon={Cpu} color="purple" delay={0.4} />
                </div>

                {/* COLUMNA CENTRAL: El Núcleo */}
                <div className="lg:col-span-6 flex flex-col items-center justify-center relative order-1 lg:order-2">
                    <div className="absolute top-0 w-full text-center z-20">
                        <motion.div
                            key={systemState}
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="inline-block"
                        >
                            <span className={`px-4 py-1 rounded-full text-xs font-bold border tracking-widest uppercase
                        ${systemState === 'stable' ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400' :
                                    systemState === 'critical' ? 'bg-red-500/10 border-red-500 text-red-400 animate-pulse' :
                                        systemState === 'learning' ? 'bg-purple-500/10 border-purple-500 text-purple-400' :
                                            'bg-yellow-500/10 border-yellow-500 text-yellow-400'}
                    `}>
                                Estado: {systemState}
                            </span>
                        </motion.div>
                    </div>

                    {/* Núcleo Visual */}
                    <LivingNucleusSimple state={systemState} />

                    {/* Mensaje del Sistema */}
                    <div className="w-full max-w-md text-center mt-8">
                        <div className="bg-slate-900/80 backdrop-blur border-l-4 border-cyan-500 p-4 rounded-r-lg text-left shadow-2xl shadow-cyan-500/10">
                            <div className="flex items-center gap-2 mb-1 text-cyan-400 text-xs font-bold uppercase">
                                <Terminal size={12} /> System Output
                            </div>
                            <p className="font-mono text-sm text-slate-200 typing-effect">
                                {message}
                            </p>
                        </div>
                    </div>
                </div>

                {/* COLUMNA DERECHA: Ingesta de Datos */}
                <div className="lg:col-span-3 flex flex-col gap-6 justify-center order-3">
                    <KnowledgeUploader />

                    <div className="bg-black/50 border border-slate-800 rounded-xl p-4 font-mono text-xs h-48 overflow-hidden text-slate-500">
                        <p>&gt; [SYSTEM] Initializing core...</p>
                        <p>&gt; [AUTH] Admin user verified.</p>
                        <p className="text-cyan-500">&gt; [WEBSOCKET] Connection established.</p>
                        <p>&gt; [AI] Gemini-Pro model loaded.</p>
                        <p className="text-purple-500">&gt; [CONTENT] 24 new documents indexed.</p>
                        <span className="animate-pulse">_</span>
                    </div>
                </div>

            </main>
        </div>
    );
}