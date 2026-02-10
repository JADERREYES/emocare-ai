export type NucleusState = 'stable' | 'learning' | 'alert' | 'critical';

export interface EmotionMetrics {
    activeUsers: number;
    avgEmotionScore: number;
    anxietyLevel: number;
    depressionLevel: number;
    stressLevel: number;
    timestamp: Date;
}

export interface SystemAlert {
    id: string;
    level: 'info' | 'warning' | 'critical';
    message: string;
    timestamp: Date;
}
