import { EmotionMetrics } from '../types/system.types';

export function calculateEmotionTrend(metrics: EmotionMetrics) {
    return {
        slope: (metrics.anxietyLevel + metrics.stressLevel) / 2,
        isLearningPhase: metrics.activeUsers > 100
    };
}

export function detectAnomalies(metrics: EmotionMetrics) {
    const severity =
        metrics.anxietyLevel > 80 || metrics.stressLevel > 80 ? 0.9 : 0.2;

    return {
        count: Math.floor(metrics.activeUsers * 0.1),
        severity,
        isPeakHour: new Date(metrics.timestamp).getHours() >= 22
    };
}
