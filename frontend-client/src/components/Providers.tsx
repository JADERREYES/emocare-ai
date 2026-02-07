'use client';

import { ReactNode } from 'react';
import CssBaseline from '@mui/material/CssBaseline';
import { AuthProvider } from '../context/AuthContext';

// Estilos inline simples (evitamos usar variables css con keys con guiones para no causar errores TS)
const basicStyles: React.CSSProperties = {
    backgroundColor: '#09090b',
    color: '#e5e7eb',
    minHeight: '100vh',
};

interface ProvidersProps {
    children: ReactNode;
}

export default function Providers({ children }: ProvidersProps) {
    return (
        <>
            <CssBaseline />
            <div style={basicStyles}>
                <AuthProvider>
                    {children}
                </AuthProvider>
            </div>
        </>
    );
}
