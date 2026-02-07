"use client";
import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext<any>(null);

export const ThemeProvider = ({ children, userGender }: any) => {
    const [theme, setTheme] = useState({
        primary: '#00f0ff', // Cyan (Default)
        bg: '#050508',
        glow: 'rgba(0, 240, 255, 0.4)'
    });

    useEffect(() => {
        if (userGender === 'female') {
            setTheme({ primary: '#ff007a', bg: '#080506', glow: 'rgba(255, 0, 122, 0.4)' });
        } else if (userGender === 'other') {
            setTheme({ primary: '#7000ff', bg: '#060508', glow: 'rgba(112, 0, 255, 0.4)' });
        }
    }, [userGender]);

    return (
        <ThemeContext.Provider value={theme}>
            <div style={{ '--primary-color': theme.primary, '--glow-color': theme.glow } as any}>
                {children}
            </div>
        </ThemeContext.Provider>
    );
};

export const useTheme = () => useContext(ThemeContext);