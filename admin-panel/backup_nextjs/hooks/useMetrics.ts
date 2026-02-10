// src/hooks/useMetrics.ts
'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';

export type Metrics = {
    connectedUsers: number;
    activeSessions: number;
    messagesLastHour: number;
    timestamp: number;
};

export function useMetrics() {
    const [history, setHistory] = useState<Metrics[]>([]);

    useEffect(() => {
        let mounted = true;
        const load = async () => {
            try {
                const res = await api.get<Metrics>('/admin/metrics');
                if (!mounted) return;
                const item = { ...(res.data as any), timestamp: Date.now() };
                setHistory((prev) => [...prev.slice(-19), item]);
            } catch (err) {
                // ignore
            }
        };
        load();
        const id = setInterval(load, 5000);
        return () => { mounted = false; clearInterval(id); };
    }, []);

    return history;
}
