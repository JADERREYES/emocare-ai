'use client';

import { createTheme } from '@mui/material/styles';

const theme = createTheme({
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
            paper: '#1a1a1a',
        },
    },
    typography: {
        fontFamily: '"Inter", sans-serif',
    },
});

export default theme;