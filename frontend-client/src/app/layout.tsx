// src/app/layout.tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "EmoCare AI - Tu Compañero de Bienestar Emocional",
  description: "Te acompaña donde quieras, cuando quieras",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${inter.className} bg-gradient-to-br from-gray-900 to-black text-white min-h-screen`}>
        <div className="container mx-auto p-8">
          <header className="mb-8">
            <h1 className="text-4xl font-bold mb-2">
              <span className="text-blue-400">Emo</span>
              <span className="text-pink-400">Care</span>
              <span className="text-white"> AI</span>
            </h1>
            <p className="text-gray-400">Tu compañero de bienestar emocional</p>
            <p className="text-sm text-gray-500 mt-1">"Te acompaña donde quieras, cuando quieras"</p>
          </header>
          <main>{children}</main>
          <footer className="mt-12 text-center text-gray-500 text-sm">
            <p>© 2024 EmoCare AI. Proyecto de bienestar emocional con IA.</p>
          </footer>
        </div>
      </body>
    </html>
  );
}
