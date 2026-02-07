'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { ThemeProvider as MUIThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { maleTheme, femaleTheme, otherTheme, defaultTheme } from './theme';

type Gender = 'male' | 'female' | 'other';

interface ThemeContextType {
    gender: Gender;
    setGender: (gender: Gender) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function useAppTheme() {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useAppTheme must be used within a ThemeProvider');
    }
    return context;
}

interface ThemeProviderProps {
    children: ReactNode;
}

export default function ThemeProvider({ children }: ThemeProviderProps) {
    const [gender, setGender] = useState<Gender>('male');

    useEffect(() => {
        // Cargar género desde localStorage si existe
        const savedGender = localStorage.getItem('user-gender') as Gender;
        if (savedGender && ['male', 'female', 'other'].includes(savedGender)) {
            setGender(savedGender);
        }
    }, []);

    const handleSetGender = (newGender: Gender) => {
        setGender(newGender);
        localStorage.setItem('user-gender', newGender);
    };

    const getTheme = () => {
        switch (gender) {
            case 'male':
                return maleTheme;
            case 'female':
                return femaleTheme;
            case 'other':
                return otherTheme;
            default:
                return defaultTheme;
        }
    };

    return (
        <ThemeContext.Provider value={{ gender, setGender: handleSetGender }}>
            <MUIThemeProvider theme={getTheme()}>
                <CssBaseline />
                {children}
            </MUIThemeProvider>
        </ThemeContext.Provider>
    );
}