'use client';

import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

type CoreStatus = 'stable' | 'attention' | 'intervention';

export function usePresenceSocket() {
    const [status, setStatus] = useState<CoreStatus>('stable');

    useEffect(() => {
        const socket: Socket = io('http://localhost:4000');

        socket.on('core-update', (data) => {
            setStatus(data.status);
        });

        return () => {
            socket.disconnect();
        };
    }, []);

    return status;
}
