// admin-panel/src/hooks/useCore.ts
'use client';

import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

export type CoreStatus = 'stable' | 'attention' | 'intervention';

let socket: Socket | null = null;

export function useCore() {
    const [status, setStatus] = useState<CoreStatus>('stable');

    useEffect(() => {
        // solo inicializamos una vez por sesión
        if (!socket) {
            socket = io('http://localhost:4000', {
                transports: ['websocket'],
                autoConnect: true,
            });
        }

        const onUpdate = (payload: { status: CoreStatus }) => {
            if (payload?.status) setStatus(payload.status);
        };

        socket.on('core-update', onUpdate);

        return () => {
            socket?.off('core-update', onUpdate);
            // no cerramos socket globalmente para mantener la conexión compartida
        };
    }, []);

    return { status };
}
