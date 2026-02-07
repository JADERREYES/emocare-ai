'use client';

import { useState, useRef, useEffect, useCallback, KeyboardEvent } from 'react';
import {
    MessageSquare,
    X,
    Send,
    Mic,
    Smile,
    Loader2
} from 'lucide-react';
import { useWebSocket } from '@/hooks/useWebSocket';
import { useAuth } from '@/hooks/useAuth';
import { useWellness } from '@/hooks/useWellness';

interface Message {
    id: string;
    text: string;
    sender: 'user' | 'ai';
    timestamp: Date;
    isTyping?: boolean;
}

const ChatWidget = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState<Message[]>([
        {
            id: '1',
            text: '¡Hola! Soy tu asistente de IA de EmoCare. ¿En qué puedo ayudarte hoy?',
            sender: 'ai',
            timestamp: new Date()
        }
    ]);
    const [isTyping, setIsTyping] = useState(false);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const { sendMessage: sendWsMessage, isConnected } = useWebSocket();
    const { user } = useAuth();
    const { updateMetrics } = useWellness();

    const scrollToBottom = useCallback(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, []);

    // Ajustar altura del textarea automáticamente
    const adjustTextareaHeight = useCallback(() => {
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = 'auto';
            textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`;
        }
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages, scrollToBottom]);

    useEffect(() => {
        adjustTextareaHeight();
    }, [message, adjustTextareaHeight]);

    const simulateAIResponse = useCallback(() => {
        setIsTyping(true);

        setTimeout(() => {
            const responses = [
                "Entiendo cómo te sientes. ¿Podrías contarme un poco más?",
                "Gracias por compartir eso conmigo. ¿Cómo ha afectado esto a tu día?",
                "Parece que estás pasando por un momento difícil. Estoy aquí para escucharte.",
                "Te recomendaría realizar un ejercicio de respiración profunda. ¿Te gustaría que te guíe?",
                "Recuerda que es normal sentirse así a veces. ¿Hay algo específico que te preocupa?"
            ];

            const randomResponse = responses[Math.floor(Math.random() * responses.length)];

            const aiResponse: Message = {
                id: Date.now().toString(),
                text: randomResponse,
                sender: 'ai',
                timestamp: new Date()
            };

            setMessages(prev => [...prev, aiResponse]);
            setIsTyping(false);

            // Actualizar métricas de bienestar
            if (updateMetrics) {
                updateMetrics({
                    overall: Math.min(100, Math.floor(Math.random() * 10) + 85),
                    lastUpdate: new Date()
                });
            }
        }, 1500 + Math.random() * 1000);
    }, [updateMetrics]);

    const handleSendMessage = useCallback(() => {
        if (!message.trim()) return;

        const newMessage: Message = {
            id: Date.now().toString(),
            text: message.trim(),
            sender: 'user',
            timestamp: new Date()
        };

        setMessages(prev => [...prev, newMessage]);

        // Enviar via WebSocket
        if (isConnected && user?.id) {
            sendWsMessage({
                type: 'chat_message',
                content: message.trim(),
                userId: user.id,
                timestamp: new Date().toISOString()
            });
        }

        // Simular respuesta de IA
        simulateAIResponse();

        setMessage('');

        // Restaurar altura del textarea
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
        }
    }, [message, isConnected, user, sendWsMessage, simulateAIResponse]);

    const handleKeyPress = useCallback((e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    }, [handleSendMessage]);

    const handleMicClick = useCallback(() => {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
            const recognition = new SpeechRecognition();

            recognition.lang = 'es-ES';
            recognition.interimResults = false;
            recognition.maxAlternatives = 1;

            recognition.onresult = (event: any) => {
                const speechResult = event.results[0][0].transcript;
                setMessage(prev => prev + speechResult);
            };

            recognition.onerror = (event: any) => {
                console.error('Speech recognition error', event.error);
            };

            recognition.start();
        } else {
            alert('El reconocimiento de voz no está disponible en este navegador.');
        }
    }, []);

    const clearChat = useCallback(() => {
        if (window.confirm('¿Estás seguro de que quieres borrar el historial del chat?')) {
            setMessages([
                {
                    id: '1',
                    text: '¡Hola! Soy tu asistente de IA de EmoCare. ¿En qué puedo ayudarte hoy?',
                    sender: 'ai',
                    timestamp: new Date()
                }
            ]);
        }
    }, []);

    return (
        <>
            {/* Botón flotante */}
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    className="fixed bottom-6 right-6 bg-blue-500 text-white p-4 rounded-full shadow-lg hover:bg-blue-600 transition-all z-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                    aria-label="Abrir chat"
                >
                    <MessageSquare size={24} />
                </button>
            )}

            {/* Widget de Chat */}
            {isOpen && (
                <div className="fixed bottom-6 right-6 w-full max-w-md h-[600px] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col z-50 animate-in slide-in-from-bottom-5">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-4 rounded-t-2xl flex justify-between items-center">
                        <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                                <MessageSquare size={20} />
                            </div>
                            <div>
                                <h3 className="font-bold">EmoCare AI Assistant</h3>
                                <div className="flex items-center space-x-2 text-sm opacity-90">
                                    <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400' : 'bg-red-400'}`} />
                                    <span>{isConnected ? 'Conectado' : 'Conectando...'}</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center space-x-2">
                            <button
                                onClick={clearChat}
                                className="p-2 hover:bg-white/20 rounded-full transition-colors"
                                aria-label="Borrar chat"
                            >
                                <span className="text-xs">🗑️</span>
                            </button>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="p-2 hover:bg-white/20 rounded-full transition-colors"
                                aria-label="Cerrar chat"
                            >
                                <X size={20} />
                            </button>
                        </div>
                    </div>

                    {/* Contenedor de mensajes */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                        {messages.map((msg) => (
                            <div
                                key={msg.id}
                                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                            >
                                <div
                                    className={`max-w-xs lg:max-w-md rounded-2xl p-4 ${msg.sender === 'user'
                                        ? 'bg-blue-500 text-white rounded-br-none'
                                        : 'bg-gray-100 text-gray-800 rounded-bl-none'
                                        }`}
                                >
                                    {msg.isTyping ? (
                                        <div className="flex items-center space-x-1">
                                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
                                        </div>
                                    ) : (
                                        <>
                                            <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                                            <p className={`text-xs mt-2 ${msg.sender === 'user' ? 'text-blue-200' : 'text-gray-500'
                                                }`}>
                                                {msg.timestamp.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </>
                                    )}
                                </div>
                            </div>
                        ))}

                        {/* Indicador de escritura */}
                        {isTyping && (
                            <div className="flex justify-start">
                                <div className="bg-gray-100 text-gray-800 rounded-2xl rounded-bl-none p-4">
                                    <div className="flex items-center space-x-1">
                                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
                                    </div>
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* Área de entrada */}
                    <div className="p-4 border-t border-gray-200">
                        <div className="flex space-x-2">
                            <button
                                onClick={handleMicClick}
                                className="p-3 text-gray-500 hover:text-blue-500 transition-colors rounded-lg hover:bg-gray-100"
                                aria-label="Usar micrófono"
                            >
                                <Mic size={20} />
                            </button>

                            <div className="flex-1 relative">
                                <textarea
                                    ref={textareaRef}
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    onKeyDown={handleKeyPress}
                                    placeholder="Escribe tu mensaje..."
                                    className="w-full border border-gray-300 rounded-xl p-3 pr-12 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800 placeholder-gray-500"
                                    rows={1}
                                    maxLength={500}
                                    aria-label="Mensaje de chat"
                                />
                                <div className="absolute right-3 bottom-3 flex items-center space-x-1">
                                    <span className="text-xs text-gray-400">
                                        {message.length}/500
                                    </span>
                                </div>
                            </div>

                            <button
                                onClick={handleSendMessage}
                                disabled={!message.trim() || isTyping}
                                className="p-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                                aria-label="Enviar mensaje"
                            >
                                {isTyping ? (
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                ) : (
                                    <Send size={20} />
                                )}
                            </button>
                        </div>
                        <p className="text-xs text-gray-500 text-center mt-2">
                            🔒 Tus conversaciones son privadas y seguras
                        </p>
                    </div>
                </div>
            )}
        </>
    );
};

export default ChatWidget;