// frontend-client/src/app/layout.tsx
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/components/providers/AuthProvider';
import { WebSocketProvider } from '@/components/providers/WebSocketProvider';
import { WellnessProvider } from '@/components/providers/WellnessProvider';
import Navbar from '@/components/layout/Navbar';
import BottomNav from '@/components/layout/BottomNav';
import ChatWidget from '@/components/chat/ChatWidget';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'EmoCare - Tu Bienestar Emocional',
  description: 'Asistente de salud emocional con IA',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="light">
      <body className={`${inter.className} bg-gradient-to-br from-blue-50 to-indigo-50 min-h-screen`}>
        <AuthProvider>
          <WellnessProvider>
            <WebSocketProvider>
              <div className="min-h-screen flex flex-col">
                <Navbar />

                <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
                  {children}
                </main>

                <BottomNav />

                {/* Widget de Chat Flotante */}
                <ChatWidget />
              </div>
            </WebSocketProvider>
          </WellnessProvider>
        </AuthProvider>
      </body>
    </html>
  );
}