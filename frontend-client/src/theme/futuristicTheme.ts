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
            main: '#00F0FF', // Cian
        },
        secondary: {
            main: '#7000FF', // Violeta
        },
        text: {
            primary: '#FFFFFF',
            secondary: '#A0A0C0',
        },
    },
    components: {
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: 0,
                    textTransform: 'none',
                }
            }
        }
    }
});

export default futuristicTheme;