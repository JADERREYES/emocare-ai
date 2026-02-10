// admin-panel/src/theme/theme.ts
import { createTheme, ThemeOptions } from '@mui/material/styles';

export function createThemeWithoutFunctions() {
    const themeOptions: ThemeOptions = {
        palette: {
            mode: 'dark' as const,
            primary: {
                main: '#06b6d4',
            },
            secondary: {
                main: '#8b5cf6',
            },
            background: {
                default: '#09090b',
                paper: '#18181b',
            },
        },
        shape: {
            borderRadius: 12,
        },
        typography: {
            fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
        },
        components: {
            MuiCard: {
                styleOverrides: {
                    root: {
                        backgroundImage: 'none',
                        backgroundColor: 'rgba(255, 255, 255, 0.03)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                    },
                },
            },
            MuiPaper: {
                styleOverrides: {
                    root: {
                        backgroundImage: 'none',
                        backgroundColor: 'rgba(255, 255, 255, 0.03)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                    },
                },
            },
        },
    };

    return createTheme(themeOptions);
}