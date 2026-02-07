'use client';
import { Box, Button, Container, TextField, Typography, Paper, Fade, CircularProgress, Alert } from '@mui/material';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api'; // Importamos tu conexión real

export default function LoginPage() {
    const router = useRouter();
    const [isRegistering, setIsRegistering] = useState(false); // false = Login, true = Registro
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Estado del formulario
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            if (isRegistering) {
                // --- REGISTRO ---
                // 1. Crear usuario en MongoDB
                await api.post('/auth/register', formData);

                // 2. Auto-login inmediato
                const res = await api.post('/auth/login', { email: formData.email, password: formData.password });

                // 3. Guardar Token
                localStorage.setItem('token', res.data.access_token);

                // 4. Ir al chat
                router.push('/dashboard/');
            } else {
                // --- LOGIN ---
                const res = await api.post('/auth/login', { email: formData.email, password: formData.password });
                localStorage.setItem('token', res.data.access_token);
                router.push('/dashboard');
            }
        } catch (err: any) {
            console.error(err);
            // Mostrar mensaje bonito si falla
            setError(err.response?.data?.message || 'Error de conexión. Verifica que el servidor (puerto 4000) esté corriendo.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box sx={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'radial-gradient(circle at 50% 50%, #101020 0%, #000 100%)', // Fondo oscuro elegante
        }}>
            <Container maxWidth="xs">
                <Fade in={true} timeout={800}>
                    <Paper elevation={24} sx={{
                        p: 5,
                        width: '100%',
                        textAlign: 'center',
                        background: 'rgba(255, 255, 255, 0.03)', // Cristal casi invisible
                        backdropFilter: 'blur(20px)',            // Efecto borroso potente
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: 4,
                        boxShadow: '0 0 50px rgba(0, 0, 0, 0.5)'
                    }}>
                        {/* Título Brillante */}
                        <Typography variant="h4" sx={{ mb: 1, fontWeight: 'bold', letterSpacing: 1, color: '#fff' }}>
                            {isRegistering ? 'Crear Enlace' : 'Identificación'}
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 4, color: '#A0A0C0' }}>
                            {isRegistering ? 'Únete al santuario EmoCare' : 'Bienvenido de nuevo, viajero.'}
                        </Typography>

                        {error && (
                            <Alert severity="error" variant="filled" sx={{ mb: 3, borderRadius: 2 }}>
                                {error}
                            </Alert>
                        )}

                        <form onSubmit={handleSubmit}>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>

                                {isRegistering && (
                                    <TextField
                                        fullWidth label="Tu Nombre" name="name"
                                        value={formData.name} onChange={handleChange}
                                        variant="filled" required
                                        // AGREGA ESTO:
                                        autoComplete="name"
                                        sx={{ '& .MuiFilledInput-root': { background: 'rgba(0,0,0,0.3)' } }}
                                    />
                                )}

                                <TextField
                                    fullWidth label="Correo Electrónico" name="email" type="email"
                                    value={formData.email} onChange={handleChange}
                                    variant="filled" required
                                    // AGREGA ESTO:
                                    autoComplete="email"
                                    sx={{ '& .MuiFilledInput-root': { background: 'rgba(0,0,0,0.3)' } }}
                                />

                                <TextField
                                    fullWidth label="Contraseña" name="password" type="password"
                                    value={formData.password} onChange={handleChange}
                                    variant="filled" required
                                    // AGREGA ESTO:
                                    autoComplete={isRegistering ? "new-password" : "current-password"}
                                    sx={{ '& .MuiFilledInput-root': { background: 'rgba(0,0,0,0.3)' } }}
                                />

                                <Button
                                    type="submit"
                                    variant="contained"
                                    fullWidth
                                    disabled={loading}
                                    sx={{
                                        mt: 2,
                                        height: 50,
                                        fontSize: '1rem',
                                        background: isRegistering ? 'linear-gradient(90deg, #7000FF, #00F0FF)' : '#00F0FF',
                                        color: isRegistering ? '#fff' : '#000',
                                        fontWeight: 'bold',
                                        '&:hover': { opacity: 0.9, boxShadow: '0 0 20px rgba(0, 240, 255, 0.4)' }
                                    }}
                                >
                                    {loading ? <CircularProgress size={24} color="inherit" /> : (isRegistering ? 'REGISTRARME' : 'CONECTAR')}
                                </Button>

                                <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                                    <Typography variant="caption" sx={{ color: '#888', display: 'block', mb: 1 }}>
                                        {isRegistering ? '¿Ya tienes una cuenta?' : '¿Aún no tienes acceso?'}
                                    </Typography>
                                    <Button
                                        onClick={() => { setIsRegistering(!isRegistering); setError(''); }}
                                        sx={{ color: '#00F0FF', textDecoration: 'underline' }}
                                    >
                                        {isRegistering ? 'Iniciar Sesión' : 'Crear Cuenta Gratis'}
                                    </Button>
                                </Box>
                            </Box>
                        </form>
                    </Paper>
                </Fade>
            </Container>
        </Box>
    );
}