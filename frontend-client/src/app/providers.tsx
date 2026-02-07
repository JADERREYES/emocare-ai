'use client'; // <--- ESTO ES LO MÁS IMPORTANTE

import { AppRouterCacheProvider } from '@mui/material-nextjs/v14-appRouter'; // Asegúrate de que coincida con tu versión instalada (v13 o v14)
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

// Define tu tema aquí (o impórtalo de otro archivo)
const theme = createTheme({
    palette: {
        mode: 'dark', // O la lógica que prefieras
        primary: {
            main: '#06b6d4',
        },
        background: {
            default: '#09090b',
        },
    },
});

export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <AppRouterCacheProvider>
            <ThemeProvider theme={theme}>
                <CssBaseline />
                {children}
            </ThemeProvider>
        </AppRouterCacheProvider>
    );
}