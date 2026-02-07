'use client';
import { useState, useEffect } from 'react';
import { Box, Typography, Paper, TextField, Button, Alert, Container } from '@mui/material';
import api from '@/lib/api';

export default function FinanceSettings() {
    const [price, setPrice] = useState<number>(0);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    useEffect(() => {
        api.get('/admin/settings')
            .then(res => setPrice(res.data.subscriptionPrice))
            .catch(() => setMessage({ type: 'error', text: 'No se pudo cargar el precio actual' }));
    }, []);

    const saveSettings = async () => {
        try {
            await api.patch('/admin/settings', { subscriptionPrice: price });
            setMessage({ type: 'success', text: 'Precio de suscripción actualizado correctamente' });
        } catch (e) {
            setMessage({ type: 'error', text: 'Error al guardar la configuración' });
        }
    };

    return (
        <Container maxWidth="md" sx={{ py: 4 }}>
            <Typography variant="h4" sx={{ mb: 4, color: '#fff', fontWeight: 'bold' }}>
                Configuración <span style={{ color: '#00FF00' }}>Financiera</span>
            </Typography>

            <Paper sx={{ p: 4, bgcolor: 'rgba(20,20,35,0.9)', border: '1px solid #00FF00', boxShadow: '0 0 20px rgba(0,255,0,0.1)' }}>
                <Typography variant="h6" color="#fff" gutterBottom>Gestión de Precios Dinámicos</Typography>
                <Typography variant="body2" color="#aaa" sx={{ mb: 3 }}>
                    El valor ingresado aquí será el que se le cobre a los nuevos suscriptores y renovaciones.
                </Typography>

                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                    <TextField
                        type="number"
                        label="Precio Mensual"
                        value={price}
                        onChange={(e) => setPrice(Number(e.target.value))}
                        sx={{
                            bgcolor: '#1a1a2e',
                            input: { color: 'white' },
                            label: { color: '#aaa' },
                            width: '250px'
                        }}
                    />
                    <Button
                        variant="contained"
                        color="success"
                        onClick={saveSettings}
                        sx={{ height: '56px', px: 4, fontWeight: 'bold' }}
                    >
                        Actualizar Precio
                    </Button>
                </Box>

                {message && (
                    <Alert severity={message.type} sx={{ mt: 3, bgcolor: '#1a1a2e', color: '#fff' }}>
                        {message.text}
                    </Alert>
                )}
            </Paper>
        </Container>
    );
}