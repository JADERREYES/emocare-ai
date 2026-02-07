'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';

type CoreStatus = 'stable' | 'attention' | 'intervention';

interface CoreState {
    status: CoreStatus;
    alerts: number;
}

const CoreContext = createContext<CoreState>({
    status: 'stable',
    alerts: 0,
});

export const CoreProvider = ({ children }: { children: React.ReactNode }) => {
    const [state, setState] = useState<CoreState>({
        status: 'stable',
        alerts: 0,
    });

    useEffect(() => {
        const socket = io('http://localhost:4000');

        socket.on('core-update', (data: CoreState) => {
            setState(data);
        });

        return () => {
            socket.disconnect();
        };
    }, []);

    return (
        <CoreContext.Provider value={state}>
            {children}
        </CoreContext.Provider>
    );
};

export const useCore = () => useContext(CoreContext);
