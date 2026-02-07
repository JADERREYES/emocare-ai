'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

type Emotion = 'neutral' | 'sad' | 'joy' | 'anxious' | 'crisis';

const EmotionContext = createContext<{
    emotion: Emotion;
    setEmotion: (e: Emotion) => void;
} | null>(null);

export function EmotionProvider({ children }: { children: ReactNode }) {
    const [emotion, setEmotion] = useState<Emotion>('neutral');

    return (
        <EmotionContext.Provider value={{ emotion, setEmotion }}>
            {children}
        </EmotionContext.Provider>
    );
}

export function useEmotion() {
    const ctx = useContext(EmotionContext);
    if (!ctx) throw new Error('useEmotion must be inside EmotionProvider');
    return ctx;
}
