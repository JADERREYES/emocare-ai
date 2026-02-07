'use client';
import React, { createContext, useContext, useState, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';

const NeuralContext = createContext<any>(null);

export const NeuralProvider = ({ children }: { children: React.ReactNode }) => {
    const [isLocked, setIsLocked] = useState(false);
    const [socket, setSocket] = useState<Socket | null>(null);

    useEffect(() => {
        // 1. Inicializar socket
        const newSocket = io('http://192.168.20.25:3000');
        setSocket(newSocket);

        // 2. Listener de Bloqueo Visual
        newSocket.on(`NEURAL_LOCK_TRIGGER`, (data: any) => {
            if (data.isLocked) setIsLocked(true);
            else setIsLocked(false);
        });

        return () => { newSocket.disconnect(); };
    }, []);

    return (
        <NeuralContext.Provider value={{ isLocked, setIsLocked, socket }}>
            {children}
        </NeuralContext.Provider>
    );
};

export const useNeural = () => useContext(NeuralContext);