'use client';
import { useState, useEffect } from 'react';
import { Box, Typography, Paper, TextField, Button, Alert, Container, Divider } from '@mui/material';
import SettingsIcon from '@mui/icons-material/Settings';
import api from '@/lib/api';

export default function SystemSettings() {
    const [config, setConfig] = useState({ subscriptionPrice: 0, trialDays: 0 });
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    useEffect(() => {
        // Cargar configuración inicial del backend
        api.get('/admin/settings')
            .then(res => setConfig(res.data))
            .catch(() => setMessage({ type: 'error', text: 'Error al conectar con el servidor' }));
    }, []);

    const handleSave = async () => {
        try {
            await api.patch('/admin/settings', config);
            setMessage({ type: 'success', text: 'Configuración del sistema actualizada correctamente' });
            // Limpiar mensaje después de 3 segundos
            setTimeout(() => setMessage(null), 3000);
        } catch (e) {
            setMessage({ type: 'error', text: 'No se pudieron guardar los cambios' });
        }
    };

    return (
        <Container maxWidth="md" sx={{ py: 4 }}>
            <Typography variant="h4" sx={{ mb: 4, color: '#fff', fontWeight: 'bold' }}>
                Ajustes del <span style={{ color: '#7000FF' }}>Sistema</span>
            </Typography>

            <Paper sx={{ p: 4, bgcolor: 'rgba(20,20,35,0.9)', border: '1px solid #7000FF', boxShadow: '0 0 15px rgba(112,0,255,0.2)' }}>
                <Box sx={{ mb: 4 }}>
                    <Typography variant="h6" color="#fff" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <SettingsIcon sx={{ color: '#7000FF' }} /> Días de Prueba Gratuita (Trial)
                    </Typography>
                    <Typography variant="body2" color="#aaa" sx={{ mb: 2 }}>
                        Establece cuántos días de acceso completo tendrá un usuario nuevo antes de pasar a "Modo Lectura".
                    </Typography>
                    <TextField
                        type="number"
                        fullWidth
                        value={config.trialDays}
                        onChange={(e) => setConfig({ ...config, trialDays: Number(e.target.value) })}
                        sx={{
                            bgcolor: '#1a1a2e',
                            input: { color: 'white' },
                            '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#333' } }
                        }}
                    />
                </Box>

                <Divider sx={{ my: 4, bgcolor: '#333' }} />

                <Box sx={{ mb: 4 }}>
                    <Typography variant="h6" color="#fff" gutterBottom>
                        Precio de Suscripción Mensual (USD)
                    </Typography>
                    <Typography variant="body2" color="#aaa" sx={{ mb: 2 }}>
                        Este valor se utiliza para calcular los ingresos estimados en el dashboard.
                    </Typography>
                    <TextField
                        type="number"
                        fullWidth
                        value={config.subscriptionPrice}
                        onChange={(e) => setConfig({ ...config, subscriptionPrice: Number(e.target.value) })}
                        sx={{
                            bgcolor: '#1a1a2e',
                            input: { color: 'white' },
                            '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#333' } }
                        }}
                    />
                </Box>

                {message && (
                    <Alert severity={message.type} sx={{ mb: 3, bgcolor: '#1a1a2e', color: '#fff', border: `1px solid ${message.type === 'success' ? '#4caf50' : '#f44336'}` }}>
                        {message.text}
                    </Alert>
                )}

                <Button
                    variant="contained"
                    fullWidth
                    size="large"
                    onClick={handleSave}
                    sx={{
                        bgcolor: '#7000FF',
                        fontWeight: 'bold',
                        '&:hover': { bgcolor: '#5a00cc' }
                    }}
                >
                    Guardar Configuración Global
                </Button>
            </Paper>
        </Container>
    );
}