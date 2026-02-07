// src/hooks/useRag.ts
'use client';

import { useState } from 'react';
import api from '@/lib/api';

export interface RagResult {
    answer: string;
    confidence: number;
    sources?: string[];
}

export function useRag() {
    const [answer, setAnswer] = useState<string>('');
    const [confidence, setConfidence] = useState<number>(0);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const query = async (question: string) => {
        try {
            setLoading(true);
            setError(null);

            const res = await api.post<RagResult>('/rag/query', {
                question,
            });

            setAnswer(res.data.answer);
            setConfidence(res.data.confidence ?? 0);
        } catch (err) {
            console.error('[RAG ERROR]', err);
            setError('No se pudo obtener respuesta del motor clínico.');
            setAnswer('');
            setConfidence(0);
        } finally {
            setLoading(false);
        }
    };

    return {
        query,
        answer,
        confidence,
        loading,
        error,
    };
}
