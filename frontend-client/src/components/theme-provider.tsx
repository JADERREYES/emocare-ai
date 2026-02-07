'use client';

import { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'light' | 'dark';

type ThemeProviderProps = {
    children: React.ReactNode;
    attribute?: string;
    defaultTheme?: Theme;
    enableSystem?: boolean;
    disableTransitionOnChange?: boolean;
};

const ThemeProviderContext = createContext<{
    theme: Theme;
    setTheme: (theme: Theme) => void;
} | undefined>(undefined);

export function ThemeProvider({
    children,
    attribute = 'class',
    defaultTheme = 'light',
    enableSystem = false,
    disableTransitionOnChange = false,
    ...props
}: ThemeProviderProps) {
    const [theme, setTheme] = useState<Theme>(defaultTheme);

    useEffect(() => {
        const root = document.documentElement;

        if (disableTransitionOnChange) {
            const original = root.style.transition;
            root.style.transition = '';
            requestAnimationFrame(() => {
                root.style.transition = original;
            });
        }

        if (attribute === 'class') {
            root.classList.remove('light', 'dark');
            root.classList.add(theme);
        }
    }, [theme, attribute, disableTransitionOnChange]);

    return (
        <ThemeProviderContext.Provider
            value={{
                theme,
                setTheme,
            }}
            {...props}
        >
            {children}
        </ThemeProviderContext.Provider>
    );
}

export const useTheme = () => {
    const context = useContext(ThemeProviderContext);
    if (context === undefined)
        throw new Error('useTheme must be used within a ThemeProvider');
    return context;
};
