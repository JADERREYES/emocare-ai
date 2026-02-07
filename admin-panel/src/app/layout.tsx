'use client';

import { ReactNode } from 'react';
import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/components/providers/AuthProvider';
import { WebSocketProvider } from '@/components/providers/WebSocketProvider';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import AdminSidebar from '@/components/layout/AdminSidebar';
import Navbar from '@/components/layout/Navbar';

const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={inter.className}>
      <head>
        <title>EmoCare AI Admin Panel</title>
        <meta name="description" content="Administration panel for EmoCare AI" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <AuthProvider>
          <WebSocketProvider>
            <ThemeProvider>
              <div className="flex flex-col min-h-screen">
                <Navbar />
                <div className="flex flex-1">
                  <AdminSidebar />
                  <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto">
                    {children}
                  </main>
                </div>
              </div>
            </ThemeProvider>
          </WebSocketProvider>
        </AuthProvider>
      </body>
    </html>
  );
}