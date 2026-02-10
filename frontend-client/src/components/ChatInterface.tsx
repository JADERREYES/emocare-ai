// src/components/ChatInterface.tsx - COMPONENTE COMPLETO
"use client";

import { useState, useRef, useEffect } from "react";
import { Send, User, Bot, AlertCircle, Wifi, WifiOff, Brain } from "lucide-react";

const API_BASE_URL = "http://localhost:3001";

interface Message {
  id: string;
  content: string;
  sender: "user" | "ai";
  timestamp: Date;
  emotion?: string;
}

export default function ChatInterface() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      content: "¡Hola! Soy EmoCare AI, tu compañero de bienestar emocional. Estoy aquí para escucharte y apoyarte. ¿Cómo te sientes hoy?",
      sender: "ai",
      timestamp: new Date(),
      emotion: "calmado",
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [userId] = useState(() => `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  const [backendStatus, setBackendStatus] = useState<"checking" | "online" | "offline">("checking");
  const [backendInfo, setBackendInfo] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Verificar estado del backend al cargar
  useEffect(() => {
    checkBackendStatus();
  }, []);

  const checkBackendStatus = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/health`);
      if (response.ok) {
        const data = await response.json();
        setBackendStatus("online");
        setBackendInfo(data);
        console.log("✅ Backend conectado:", data);
      } else {
        setBackendStatus("offline");
      }
    } catch (error) {
      setBackendStatus("offline");
      console.error("❌ Backend desconectado:", error);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading || backendStatus !== "online") return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: input,
      sender: "user",
      timestamp: new Date(),
      emotion: "neutral",
    };

    setMessages((prev) => [...prev, userMessage]);
    const currentInput = input;
    setInput("");
    setIsLoading(true);

    try {
      // LLAMADA REAL AL BACKEND
      console.log("📤 Enviando mensaje al backend:", currentInput);
      
      const response = await fetch(`${API_BASE_URL}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          message: currentInput, 
          userId: userId 
        }),
      });
      
      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log("📥 Respuesta recibida:", data);
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: data.response,
        sender: "ai",
        timestamp: new Date(),
        emotion: data.emotion || "neutral",
      };

      setMessages((prev) => [...prev, aiMessage]);
      
    } catch (error: any) {
      console.error("❌ Error completo:", error);
      
      let errorMessage = "Lo siento, hubo un error al procesar tu mensaje.";
      
      if (error.message?.includes("Failed to fetch")) {
        errorMessage = "No se pudo conectar con el servidor. Verifica que el backend esté corriendo.";
        setBackendStatus("offline");
      }

      const errorMsg: Message = {
        id: (Date.now() + 2).toString(),
        content: `${errorMessage}\n\nMensaje original: "${currentInput.substring(0, 50)}..."`,
        sender: "ai",
        timestamp: new Date(),
        emotion: "error",
      };
      
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const getStatusColor = () => {
    switch (backendStatus) {
      case "online": return "text-green-400";
      case "offline": return "text-red-400";
      case "checking": return "text-yellow-400";
      default: return "text-gray-400";
    }
  };

  const getStatusIcon = () => {
    switch (backendStatus) {
      case "online": return <Wifi className="w-4 h-4" />;
      case "offline": return <WifiOff className="w-4 h-4" />;
      case "checking": return <div className="w-4 h-4 rounded-full border-2 border-yellow-400 border-t-transparent animate-spin" />;
    }
  };

  const getStatusText = () => {
    switch (backendStatus) {
      case "online": return "Conectado";
      case "offline": return "Desconectado";
      case "checking": return "Conectando...";
      default: return "Desconocido";
    }
  };

  return (
    <div className="flex flex-col h-[600px] border border-gray-700 rounded-xl overflow-hidden bg-gray-900/50">
      {/* Header con estado detallado */}
      <div className="p-4 border-b border-gray-700 bg-gray-900/80">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-purple-600 to-pink-600">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold">EmoCare AI</h3>
              <p className="text-sm text-gray-400">Asistente de bienestar emocional</p>
            </div>
          </div>
          
          <div className={`flex items-center gap-2 ${getStatusColor()}`}>
            {getStatusIcon()}
            <span className="text-sm">{getStatusText()}</span>
          </div>
        </div>
        
        {/* Info del backend */}
        {backendStatus === "online" && backendInfo && (
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="bg-green-500/10 p-2 rounded">
              <div className="font-medium">Backend</div>
              <div className="text-green-400">v{backendInfo.version}</div>
            </div>
            <div className="bg-blue-500/10 p-2 rounded">
              <div className="font-medium">Base de datos</div>
              <div className="text-blue-400">Conectada</div>
            </div>
            <div className="bg-purple-500/10 p-2 rounded">
              <div className="font-medium">IA</div>
              <div className="text-purple-400">
                {backendInfo.openai === "configured" ? "OpenAI" : "Simulada"}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Área de mensajes */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${message.sender === "user" ? "flex-row-reverse" : ""}`}
          >
            <div
              className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                message.sender === "user"
                  ? "bg-gradient-to-br from-blue-600 to-cyan-600"
                  : "bg-gradient-to-br from-purple-600 to-pink-600"
              }`}
            >
              {message.sender === "user" ? (
                <User className="w-4 h-4 text-white" />
              ) : (
                <Bot className="w-4 h-4 text-white" />
              )}
            </div>
            <div
              className={`max-w-[70%] rounded-2xl p-4 ${
                message.sender === "user"
                  ? "bg-blue-500/20 border border-blue-500/30 rounded-tr-none"
                  : message.emotion === "error"
                  ? "bg-red-500/10 border border-red-500/30 rounded-tl-none"
                  : "bg-gray-800/70 border border-gray-700 rounded-tl-none"
              }`}
            >
              <p className="whitespace-pre-wrap">{message.content}</p>
              <div className="flex justify-between items-center mt-2">
                {typeof window !== "undefined" ? (
  <p className="text-xs opacity-60">
    {message.timestamp.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })}
  </p>
) : (
  <p className="text-xs opacity-60">--:--</p>
)}
                {message.emotion && message.emotion !== "error" && message.emotion !== "neutral" && (
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    message.emotion === "feliz" ? "bg-yellow-500/20 text-yellow-300" :
                    message.emotion === "triste" ? "bg-blue-500/20 text-blue-300" :
                    message.emotion === "ansioso" ? "bg-purple-500/20 text-purple-300" :
                    "bg-green-500/20 text-green-300"
                  }`}>
                    {message.emotion}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex gap-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-gradient-to-br from-purple-600 to-pink-600">
              <Brain className="w-4 h-4 text-white animate-pulse" />
            </div>
            <div className="bg-gray-800/70 border border-gray-700 rounded-2xl rounded-tl-none p-4">
              <div className="flex flex-col gap-2">
                <div className="flex gap-2">
                  <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: "0.4s" }}></div>
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  {backendInfo?.openai === "configured" 
                    ? "Procesando con IA OpenAI..." 
                    : "Generando respuesta..."}
                </p>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input con estado de conexión */}
      <div className="p-4 border-t border-gray-700 bg-gray-900/80">
        {backendStatus === "offline" && (
          <div className="mb-3 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
            <div className="flex items-center gap-2 text-red-300 text-sm">
              <AlertCircle className="w-4 h-4" />
              <span>
                Backend desconectado. Verifica que esté corriendo en{" "}
                <code className="bg-red-900/30 px-2 py-1 rounded">http://localhost:3001</code>
              </span>
            </div>
          </div>
        )}
        
        {backendStatus === "online" && backendInfo?.openai === "configured" && (
          <div className="mb-3 p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
            <div className="flex items-center gap-2 text-green-300 text-sm">
              <Brain className="w-4 h-4" />
              <span>
                ✅ Conectado a OpenAI
              </span>
            </div>
          </div>
        )}
        
        <div className="flex gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder={
              backendStatus === "online" 
                ? "Escribe cómo te sientes o haz una pregunta..."
                : "Esperando conexión con el backend..."
            }
            className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent"
            rows={2}
            disabled={isLoading || backendStatus !== "online"}
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim() || backendStatus !== "online"}
            className="self-end px-5 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-medium hover:from-blue-700 hover:to-purple-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            {isLoading ? "Procesando..." : "Enviar"}
          </button>
        </div>
        
        <div className="flex justify-between items-center mt-2">
          <p className="text-xs text-gray-500">
            {backendStatus === "online" 
              ? "Presiona Enter para enviar"
              : `Backend: ${getStatusText()}`
            }
          </p>
          <p className="text-xs text-gray-500">
            ID: {userId.substring(0, 8)}...
          </p>
        </div>
      </div>
    </div>
  );
}

