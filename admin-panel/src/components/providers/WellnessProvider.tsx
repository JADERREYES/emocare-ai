'use client';

import React, { createContext, useState, ReactNode, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';

interface WellnessMetrics {
    emotional: number;
    mental: number;
    physical: number;
    social: number;
    overall: number;
    lastUpdated: Date;
}

interface WellnessContextType {
    metrics: WellnessMetrics | null;
    isLoading: boolean;
    updateMetrics: (newMetrics: Partial<WellnessMetrics>) => void;
    refreshMetrics: () => Promise<void>;
}

export const WellnessContext = createContext<WellnessContextType | undefined>(undefined);

export const WellnessProvider = ({ children }: { children: ReactNode }) => {
    const [metrics, setMetrics] = useState<WellnessMetrics | null>({
        emotional: 75,
        mental: 80,
        physical: 70,
        social: 85,
        overall: 77,
        lastUpdated: new Date()
    });
    const [isLoading, setIsLoading] = useState(false);
    const { user } = useAuth();

    useEffect(() => {
        if (user) {
            refreshMetrics();
        }
    }, [user]);

    const refreshMetrics = async () => {
        if (!user) return;

        setIsLoading(true);
        try {
            const response = await fetch('/api/wellness/metrics');
            if (response.ok) {
                const data = await response.json();
                setMetrics(data);
            }
        } catch (error) {
            console.error('Error fetching wellness metrics:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const updateMetrics = (newMetrics: Partial<WellnessMetrics>) => {
        setMetrics(prev => prev ? { ...prev, ...newMetrics } : null);
    };

    return (
        <WellnessContext.Provider value={{ metrics, isLoading, updateMetrics, refreshMetrics }}>
            {children}
        </WellnessContext.Provider>
    );
};