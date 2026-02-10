// src/components/ClientOnlyChat.tsx
"use client";

import { Suspense } from "react";
import dynamic from "next/dynamic";

// Importar ChatInterface SIN SSR (Server-Side Rendering)
const ChatInterface = dynamic(() => import("./ChatInterface"), {
  ssr: false,
  loading: () => (
    <div className="h-[600px] border border-gray-700 rounded-xl flex items-center justify-center bg-gray-900/50">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500 mb-4"></div>
        <p className="text-gray-400">Inicializando asistente emocional...</p>
      </div>
    </div>
  ),
});

export default function ClientOnlyChat() {
  return (
    <Suspense fallback={<div>Cargando chat...</div>}>
      <ChatInterface />
    </Suspense>
  );
}
