'use client';
import { createTheme } from '@mui/material/styles';

const futuristicTheme = createTheme({
    palette: {
        mode: 'dark',
        background: {
            default: '#05050A',
            paper: 'rgba(20, 20, 35, 0.6)',
        },
        primary: {
            main: '#00F0FF',
        },
        secondary: {
            main: '#7000FF',
        },
        text: {
            primary: '#FFFFFF',
            secondary: '#A0A0C0',
        },
    },
});

export default futuristicTheme;