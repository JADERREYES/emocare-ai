'use client';
import { useState } from 'react';
import { Box, Typography, Paper, Stack, Button } from '@mui/material';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

export default function IdentitySync() {
    const [selected, setSelected] = useState<string | null>(null);
    const router = useRouter();

    const handleSync = async () => {
        if (!selected) return;
        try {
            await api.post('/onboarding/identity', { gender: selected });
            router.push('/chat'); // Directo al núcleo
        } catch (e) { console.error("Error en sintonización"); }
    };

    return (
        <Box sx={{
            height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center',
            background: 'radial-gradient(circle, #1a2a3a 0%, #05070c 100%)', color: '#fff'
        }}>
            <Paper sx={{ p: 6, bgcolor: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(20px)', border: '1px solid rgba(0,255,255,0.2)', borderRadius: 8, textAlign: 'center', maxWidth: 500 }}>
                <Typography variant="h4" sx={{ fontWeight: 900, mb: 1, letterSpacing: -1 }}>SINTONIZACIÓN</Typography>
                <Typography variant="body2" sx={{ color: 'rgba(0,255,255,0.6)', mb: 5, letterSpacing: 2 }}>ESTABLECIENDO VÍNCULO EMPÁTICO</Typography>

                <Stack spacing={2}>
                    {['hombre', 'mujer', 'otro'].map((g) => (
                        <Button
                            key={g}
                            onClick={() => setSelected(g)}
                            variant={selected === g ? "contained" : "outlined"}
                            sx={{
                                py: 2, borderRadius: 4,
                                borderColor: 'rgba(0,255,255,0.3)',
                                color: '#fff',
                                bgcolor: selected === g ? 'rgba(0,255,255,0.2)' : 'transparent',
                                '&:hover': { bgcolor: 'rgba(0,255,255,0.1)' }
                            }}
                        >
                            {g.toUpperCase()}
                        </Button>
                    ))}
                </Stack>

                <Button
                    fullWidth disabled={!selected} onClick={handleSync}
                    sx={{ mt: 6, py: 2, bgcolor: '#00ffff', color: '#000', fontWeight: 'bold', borderRadius: 4, '&:hover': { bgcolor: '#00cccc' } }}
                >
                    INICIAR ENLACE NEURAL
                </Button>
            </Paper>
        </Box>
    );
}