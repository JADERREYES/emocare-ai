'use client';

import React, { createContext, ReactNode, useState, useEffect } from 'react';

interface WebSocketContextType {
  isConnected: boolean;
  notifications: any[];
}

export const WebSocketContext = createContext<WebSocketContextType | undefined>(undefined);

export const WebSocketProvider = ({ children }: { children: ReactNode }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    // Simulate WebSocket connection for now
    setTimeout(() => setIsConnected(true), 1000);

    // In production, connect to WebSocket server
    // const ws = new WebSocket('ws://localhost:3001/admin');
  }, []);

  return (
    <WebSocketContext.Provider value={{ isConnected, notifications }}>
      {children}
    </WebSocketContext.Provider>
  );
};