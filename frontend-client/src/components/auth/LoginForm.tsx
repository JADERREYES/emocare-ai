'use client';

import React, { useState } from 'react';
import { Box, Button, TextField, Typography, Container, Paper, Link, Alert } from '@mui/material';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

export default function LoginForm() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await api.post('/auth/login', {
                email,
                password
            });

            // Guardar token y datos de usuario
            localStorage.setItem('auth-token', response.data.access_token);
            localStorage.setItem('user-data', JSON.stringify(response.data.user));

            // Verificar si es admin
            if (response.data.user.role === 'admin') {
                localStorage.setItem('admin-token', response.data.access_token);
                router.push('/admin/dashboard');
            } else {
                router.push('/chat');
            }

        } catch (err: any) {
            console.error('Login error:', err);
            setError(
                err.response?.data?.message ||
                err.message ||
                'Error al iniciar sesión. Verifica tus credenciales.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container component="main" maxWidth="xs">
            <Box sx={{
                marginTop: 8,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                minHeight: '80vh'
            }}>
                <Paper elevation={3} sx={{
                    padding: 4,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    width: '100%',
                    borderRadius: 2
                }}>
                    <Typography component="h1" variant="h5" gutterBottom sx={{ mb: 3 }}>
                        Admin - Iniciar Sesión
                    </Typography>

                    {error && (
                        <Alert severity="error" sx={{ width: '100%', mb: 2 }}>
                            {error}
                        </Alert>
                    )}

                    <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            id="email"
                            label="Correo Electrónico"
                            name="email"
                            autoComplete="email"
                            autoFocus
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={loading}
                        />
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            name="password"
                            label="Contraseña"
                            type="password"
                            id="password"
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            disabled={loading}
                        />
                        <Button
                            type="submit"
                            fullWidth
                            variant="contained"
                            sx={{ mt: 3, mb: 2, py: 1.5 }}
                            disabled={loading || !email || !password}
                        >
                            {loading ? 'Iniciando sesión...' : 'Entrar como Admin'}
                        </Button>

                        <Box sx={{ textAlign: 'center', mt: 2 }}>
                            <Typography variant="body2" color="text.secondary">
                                ¿Problemas para acceder? Contacta al administrador del sistema.
                            </Typography>
                        </Box>
                    </Box>
                </Paper>

                {/* Información de debug para desarrollo */}
                {process.env.NODE_ENV === 'development' && (
                    <Box sx={{ mt: 4, p: 2, bgcolor: '#f5f5f5', borderRadius: 1, width: '100%' }}>
                        <Typography variant="caption" color="text.secondary">
                            Debug: API URL: {process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}
                        </Typography>
                    </Box>
                )}
            </Box>
        </Container>
    );
}