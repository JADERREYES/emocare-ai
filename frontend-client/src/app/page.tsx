// src/app/page.tsx
import ClientOnlyChat from "@/components/ClientOnlyChat";

export default function Home() {
  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8 p-6 bg-white/5 rounded-2xl backdrop-blur-sm border border-blue-500/20">
        <h2 className="text-2xl font-bold mb-3">Bienvenido a tu espacio seguro</h2>
        <p className="text-gray-300">
          Este es tu espacio privado para expresar emociones, recibir apoyo y practicar 
          ejercicios de mindfulness con la ayuda de inteligencia artificial.
        </p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <ClientOnlyChat />
        </div>
        
        <div className="space-y-6">
          <div className="p-5 bg-gray-900/50 border border-gray-700 rounded-2xl">
            <h3 className="font-bold mb-3">📊 Estado del sistema</h3>
            <ul className="space-y-2 text-sm">
              <li className="flex justify-between">
                <span>Backend API</span>
                <span className="text-green-400">Online</span>
              </li>
              <li className="flex justify-between">
                <span>Base de datos</span>
                <span className="text-green-400">Conectada</span>
              </li>
              <li className="flex justify-between">
                <span>IA OpenAI</span>
                <span className="text-green-400">Configurada</span>
              </li>
              <li className="flex justify-between">
                <span>Frontend</span>
                <span className="text-green-400">Operativo</span>
              </li>
            </ul>
          </div>
          
          <div className="p-5 bg-gradient-to-br from-blue-900/30 to-purple-900/30 border border-blue-500/20 rounded-2xl">
            <h3 className="font-bold mb-3">💡 Consejo del día</h3>
            <p className="text-sm text-gray-300">
              Hoy, tómate 5 minutos para respirar conscientemente. Inhala por 4 segundos, 
              mantén por 4, exhala por 6. Repite 5 veces.
            </p>
          </div>
          
          <div className="p-5 bg-gray-900/50 border border-gray-700 rounded-2xl">
            <h3 className="font-bold mb-3">🚀 Próximas funciones</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Panel de administración</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                <span>Diario emocional</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span>Ejercicios guiados</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

