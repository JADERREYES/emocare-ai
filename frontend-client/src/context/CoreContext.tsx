// frontend-client/src/context/CoreContext.tsx
'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import axios from 'axios';

type CoreStatus = 'stable' | 'attention' | 'intervention' | 'unknown';

interface CoreContextValue {
    status: CoreStatus;
    setStatus: (s: CoreStatus) => void;
    lastUpdatedAt: number | null;
}

const CoreContext = createContext<CoreContextValue | undefined>(undefined);

export const useCore = () => {
    const ctx = useContext(CoreContext);
    if (!ctx) throw new Error('useCore must be used inside CoreProvider');
    return ctx;
};

export function CoreProvider({ children }: { children: React.ReactNode }) {
    const [status, setStatus] = useState<CoreStatus>('stable');
    const [lastUpdatedAt, setLastUpdatedAt] = useState<number | null>(null);
    const [socket, setSocket] = useState<Socket | null>(null);

    useEffect(() => {
        // 1) Try to fetch initial status from backend
        const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

        axios.get('http://localhost:4000/admin/stats', {
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        }).then((res) => {
            const s = (res.data?.coreStatus as CoreStatus) ?? 'stable';
            setStatus(s);
            setLastUpdatedAt(Date.now());
        }).catch(() => {
            // fallback: remain 'stable'
            setStatus('stable');
        });

        // 2) open socket connection
        const s = io('http://localhost:4000', {
            transports: ['websocket', 'polling'],
            autoConnect: true,
        });

        setSocket(s);

        s.on('connect', () => {
            console.log('Core socket connected', s.id);
        });

        s.on('core-update', (payload: any) => {
            // payload expected: { status: 'attention', meta: {...} }
            const newStatus = (payload?.status as CoreStatus) ?? 'stable';
            setStatus(newStatus);
            setLastUpdatedAt(Date.now());
        });

        s.on('disconnect', () => {
            console.log('Core socket disconnected');
        });

        return () => {
            s.disconnect();
        };
    }, []);

    return (
        <CoreContext.Provider value={{ status, setStatus, lastUpdatedAt }}>
            {children}
        </CoreContext.Provider>
    );
}
