import { useState, useEffect, useCallback } from 'react';
import { EmotionMetrics, SystemAlert, NucleusState } from '../types/system.types';
import { calculateEmotionTrend, detectAnomalies } from '../utils/stateCalculators';

interface AIResponse {
    action: 'suggest' | 'alert' | 'learn' | 'stabilize';
    confidence: number;
    message: string;
    data: any;
    timestamp: Date;
}

export function useNucleusAI(initialData: EmotionMetrics) {
    const [state, setState] = useState<NucleusState>('stable');
    const [insights, setInsights] = useState<AIResponse[]>([]);
    const [isLearning, setIsLearning] = useState(false);

    const analyzePatterns = useCallback(async (metrics: EmotionMetrics) => {
        setIsLearning(true);

        // Análisis en tiempo real de patrones emocionales
        const trends = calculateEmotionTrend(metrics);
        const anomalies = detectAnomalies(metrics);

        // Lógica de decisión basada en múltiples factores
        const riskScore = calculateRiskScore(trends, anomalies);

        let newState: NucleusState = 'stable';
        let response: AIResponse | null = null;

        if (riskScore > 80) {
            newState = 'critical';
            response = {
                action: 'alert',
                confidence: 0.95,
                message: 'He detectado un pico crítico de ansiedad en usuarios nocturnos. ¿Deseas activar protocolo de calma?',
                data: {
                    affectedUsers: anomalies.count,
                    peakTime: '22:00-02:00',
                    suggestedAction: 'deploy_calm_protocol'
                },
                timestamp: new Date()
            };
        } else if (riskScore > 60) {
            newState = 'alert';
            response = {
                action: 'suggest',
                confidence: 0.78,
                message: 'Tendencia descendente en bienestar general. ¿Revisar contenido de motivación?',
                data: {
                    trend: 'negative',
                    affectedSegment: 'users_25_35',
                    recommendation: 'boost_motivational_content'
                },
                timestamp: new Date()
            };
        } else if (trends.isLearningPhase) {
            newState = 'learning';
            response = {
                action: 'learn',
                confidence: 0.65,
                message: 'Procesando nuevos patrones de interacción...',
                data: {
                    patternsDetected: 12,
                    learningRate: '0.85',
                    estimatedCompletion: '5min'
                },
                timestamp: new Date()
            };
        }

        if (response) {
            setInsights(prev => [response!, ...prev.slice(0, 9)]);
        }

        setState(newState);
        setIsLearning(false);

        return { newState, response };
    }, []);

    const processUserAction = useCallback((action: string, context: any) => {
        // El núcleo "reacciona" a las acciones del administrador
        switch (action) {
            case 'analyze':
                setState('learning');
                return {
                    message: 'Profundizando en el análisis...',
                    duration: 3000
                };

            case 'ignore':
                setState('alert');
                return {
                    message: 'Alerta registrada. Continuaré monitoreando.',
                    duration: 2000
                };

            case 'deploy_protocol':
                setState('stable');
                return {
                    message: 'Protocolo activado. El sistema se está estabilizando.',
                    duration: 4000
                };

            default:
                return null;
        }
    }, []);

    // Simulación de actualizaciones en tiempo real
    useEffect(() => {
        const interval = setInterval(async () => {
            const mockUpdate = await fetchLatestMetrics();
            await analyzePatterns(mockUpdate);
        }, 10000); // Cada 10 segundos

        return () => clearInterval(interval);
    }, [analyzePatterns]);

    return {
        state,
        insights,
        isLearning,
        analyzePatterns,
        processUserAction,
        clearInsights: () => setInsights([])
    };
}

// Funciones auxiliares
function calculateRiskScore(trends: any, anomalies: any): number {
    const weights = {
        anomalySeverity: 0.4,
        trendSlope: 0.3,
        userCount: 0.2,
        timeFactor: 0.1
    };

    let score = 0;
    score += anomalies.severity * weights.anomalySeverity;
    score += Math.abs(trends.slope) * weights.trendSlope;
    score += (anomalies.count / 100) * weights.userCount;
    score += (anomalies.isPeakHour ? 0.8 : 0.2) * weights.timeFactor;

    return Math.min(100, score * 100);
}

async function fetchLatestMetrics(): Promise<EmotionMetrics> {
    // En producción, esto llamaría a tu API real
    return {
        activeUsers: Math.floor(Math.random() * 200) + 50,
        avgEmotionScore: Math.random() * 10,
        anxietyLevel: Math.random() * 100,
        depressionLevel: Math.random() * 100,
        stressLevel: Math.random() * 100,
        timestamp: new Date()
    };
}