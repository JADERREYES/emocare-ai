import { useState, useCallback } from 'react';
import { apiService } from '../services/api';

export const useChat = (userId) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const sendMessage = useCallback(async (message) => {
    if (!message.trim()) return;

    setLoading(true);
    setError(null);

    try {
      // Agregar mensaje del usuario inmediatamente
      const userMessage = {
        id: Date.now(),
        text: message,
        sender: 'user',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, userMessage]);

      // Obtener contexto de los últimos mensajes
      const context = messages
        .slice(-3)
        .map(m => m.text)
        .join(' ');

      // Enviar a la API
      const response = await apiService.sendMessage(message, userId, context);
      
      if (response.success) {
        const aiMessage = {
          id: Date.now() + 1,
          text: response.response,
          sender: 'ai',
          timestamp: new Date(),
          emotion: response.emotion || 'neutral'
        };
        setMessages(prev => [...prev, aiMessage]);
      }
    } catch (err) {
      setError(err.message);
      const errorMessage = {
        id: Date.now() + 1,
        text: 'Lo siento, estoy teniendo problemas para responder. Por favor, inténtalo de nuevo.',
        sender: 'ai',
        timestamp: new Date(),
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  }, [messages, userId]);

  const clearChat = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiService.getChatHistory(userId);
      if (response.success) {
        setMessages(response.messages);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  return {
    messages,
    loading,
    error,
    sendMessage,
    clearChat,
    loadHistory
  };
};
