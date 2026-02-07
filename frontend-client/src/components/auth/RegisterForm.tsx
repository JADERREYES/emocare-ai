'use client';

import React, { useState } from 'react';
import { Box, Button, TextField, Typography, Container, Paper, Link, MenuItem } from '@mui/material';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useAppTheme } from '@/theme/ThemeProvider';

export default function RegisterForm() {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        name: '',
        gender: 'other',
    });
    const [error, setError] = useState('');
    const router = useRouter();
    const { setGender } = useAppTheme();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const response = await api.post('/auth/register', formData);
            localStorage.setItem('auth-token', response.data.access_token);
            localStorage.setItem('user-data', JSON.stringify(response.data.user));
            setGender(response.data.user.gender);
            router.push('/chat');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Error al registrarse');
        }
    };

    return (
        <Container component="main" maxWidth="xs">
            <Box sx={{ marginTop: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Paper elevation={3} sx={{ padding: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
                    <Typography component="h1" variant="h5" gutterBottom>
                        Crear Cuenta
                    </Typography>
                    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1 }}>
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            id="name"
                            label="Nombre Completo"
                            name="name"
                            autoComplete="name"
                            autoFocus
                            value={formData.name}
                            onChange={handleChange}
                        />
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            id="email"
                            label="Correo Electrónico"
                            name="email"
                            autoComplete="email"
                            value={formData.email}
                            onChange={handleChange}
                        />
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            name="password"
                            label="Contraseña"
                            type="password"
                            id="password"
                            autoComplete="new-password"
                            value={formData.password}
                            onChange={handleChange}
                        />
                        <TextField
                            select
                            margin="normal"
                            required
                            fullWidth
                            name="gender"
                            label="Género"
                            id="gender"
                            value={formData.gender}
                            onChange={handleChange}
                        >
                            <MenuItem value="male">Hombre</MenuItem>
                            <MenuItem value="female">Mujer</MenuItem>
                            <MenuItem value="other">Otro / Prefiero no decir</MenuItem>
                        </TextField>
                        {error && (
                            <Typography color="error" variant="body2" sx={{ mt: 1 }}>
                                {error}
                            </Typography>
                        )}
                        <Button type="submit" fullWidth variant="contained" sx={{ mt: 3, mb: 2 }}>
                            Registrarse
                        </Button>
                        <Box sx={{ textAlign: 'center' }}>
                            <Link href="/login" variant="body2">
                                {"¿Ya tienes cuenta? Inicia sesión"}
                            </Link>
                        </Box>
                    </Box>
                </Paper>
            </Box>
        </Container>
    );
}
