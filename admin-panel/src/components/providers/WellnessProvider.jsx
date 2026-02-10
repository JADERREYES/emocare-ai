'use client';

import React, { createContext, useContext, useState } from 'react';

interface WellnessContextType {
    wellnessScore: number;
    emotionalState: 'high' | 'medium' | 'low';
    streakDays: number;
    lastCheckIn: Date | null;
    isLoading: boolean;
    updateMetrics: (data: any) => void;
}

export const WellnessContext = createContext<WellnessContextType | null>(null);

export const WellnessProvider = ({ children }: { children: React.ReactNode }) => {
    const [wellnessScore, setWellnessScore] = useState(75);
    const [emotionalState, setEmotionalState] = useState<'high' | 'medium' | 'low'>('medium');
    const [streakDays, setStreakDays] = useState(5);
    const [lastCheckIn, setLastCheckIn] = useState<Date | null>(new Date());

    const updateMetrics = (data: any) => {
        if (data.overall) setWellnessScore(data.overall);
        // Lógica adicional aquí
    };

    return (
        <WellnessContext.Provider value={{
            wellnessScore,
            emotionalState,
            streakDays,
            lastCheckIn,
            isLoading: false,
            updateMetrics
        }}>
            {children}
        </WellnessContext.Provider>
    );
};

export const useWellness = () => {
    const context = useContext(WellnessContext);
    if (!context) throw new Error('useWellness must be used within WellnessProvider');
    return context;
};