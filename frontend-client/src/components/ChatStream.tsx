"use client";
import React, { useState } from 'react';
import axios from 'axios';

export default function ChatStream() {
    const [messages, setMessages] = useState<any[]>([]);

    const handleSendMessage = async (message: string) => {
        try {
            // Asumiendo que 'api' es una instancia de axios configurada
            const response = await axios.post('/api/chat/send', { message });

            if (response.data.isCrisis) {
                setMessages((prev: any[]) => [...prev, {
                    role: 'ai',
                    content: 'Lo que estás sintiendo es muy importante...',
                    isEmergency: true
                }]);
            }
        } catch (error) {
            console.error("Error sending message", error);
        }
    };

    return (
        <div>
            {/* Tu interfaz de chat aquí */}
            <button onClick={() => handleSendMessage("Hola")}>Probar Chat</button>
        </div>
    );
}