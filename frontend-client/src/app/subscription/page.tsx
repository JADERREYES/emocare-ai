'use client';

import React, { useState } from 'react';
import { Box, Button, Typography, Container, Paper, Grid, Card, CardContent, CardActions } from '@mui/material';
import api from '@/lib/api';

export default function SubscriptionPage() {
    const [loading, setLoading] = useState(false);

    const handleSubscribe = async (platform: 'stripe' | 'nequi') => {
        setLoading(true);
        try {
            const response = await api.post('/payments/create-checkout-session', { platform });
            window.location.href = response.data.url;
        } catch (err) {
            console.error('Error creating checkout session', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container sx={{ py: 8 }}>
            <Typography variant="h3" align="center" gutterBottom>
                Elige tu Plan de Bienestar
            </Typography>
            <Typography variant="h6" align="center" color="text.secondary" paragraph>
                Continúa tu camino hacia el bienestar emocional con acceso ilimitado a EmoCare AI.
            </Typography>

            <Grid container spacing={4} justifyContent="center" sx={{ mt: 4 }}>
                <Grid size={{ xs: 12, md: 6 }}>
                    <Card elevation={6} sx={{ height: '100%', display: 'flex', flexDirection: 'column', borderRadius: 4 }}>
                        <CardContent sx={{ flexGrow: 1, textAlign: 'center' }}>
                            <Typography gutterBottom variant="h4" component="h2">
                                Suscripción Mensual
                            </Typography>
                            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'baseline', mb: 2 }}>
                                <Typography component="h2" variant="h3" color="text.primary">
                                    $10
                                </Typography>
                                <Typography variant="h6" color="text.secondary">
                                    /mes
                                </Typography>
                            </Box>
                            <Typography variant="subtitle1" paragraph>
                                Acceso ilimitado al Chatbot IA
                            </Typography>
                            <Typography variant="subtitle1" paragraph>
                                Diario emocional y gráficos de progreso
                            </Typography>
                            <Typography variant="subtitle1" paragraph>
                                Ejercicios de mindfulness personalizados
                            </Typography>
                        </CardContent>
                        <CardActions sx={{ p: 3, flexDirection: 'column', gap: 2 }}>
                            <Button
                                fullWidth
                                variant="contained"
                                size="large"
                                onClick={() => handleSubscribe('stripe')}
                                disabled={loading}
                            >
                                Pagar con Stripe / PayPal
                            </Button>
                            <Button
                                fullWidth
                                variant="outlined"
                                size="large"
                                onClick={() => handleSubscribe('nequi')}
                                disabled={loading}
                            >
                                Pagar con Nequi (Colombia)
                            </Button>
                        </CardActions>
                    </Card>
                </Grid>
            </Grid>
        </Container>
    );
}
