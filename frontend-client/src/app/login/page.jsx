'use client';

import React, { useState } from 'react';
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
  InputAdornment,
  IconButton,
  Link,
  Divider
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Login as LoginIcon,
  PersonAdd,
  Psychology,
  Email,
  Lock
} from '@mui/icons-material';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [gender, setGender] = useState('other');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login, register } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Validación básica
    if (!email || !password || (!isLogin && !name)) {
      setError('Por favor completa todos los campos');
      setLoading(false);
      return;
    }

    try {
      if (isLogin) {
        // Login
        const result = await login(email, password);
        if (result.success) {
          router.push('/');
        } else {
          setError(result.error);
        }
      } else {
        // Registro
        const result = await register({
          email,
          password,
          name,
          gender
        });
        if (result.success) {
          // Iniciar sesión automáticamente
          const loginResult = await login(email, password);
          if (loginResult.success) {
            router.push('/');
          }
        } else {
          setError(result.error);
        }
      }
    } catch (err) {
      setError('Error de conexión. Por favor, intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const genderOptions = [
    { value: 'male', label: 'Hombre', color: '#1976d2' },
    { value: 'female', label: 'Mujer', color: '#d81b60' },
    { value: 'other', label: 'Otro', color: '#9c27b0' }
  ];

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        p: 2
      }}
    >
      <Paper
        elevation={24}
        sx={{
          p: { xs: 3, sm: 4, md: 6 },
          width: '100%',
          maxWidth: 500,
          borderRadius: 3,
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)'
        }}
      >
        {/* Logo */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Box sx={{ display: 'inline-flex', alignItems: 'center', mb: 2 }}>
            <Psychology sx={{ fontSize: 48, color: '#667eea', mr: 2 }} />
            <Box>
              <Typography variant="h3" sx={{ fontWeight: 800, letterSpacing: 1 }}>
                <span style={{ color: '#667eea' }}>Emo</span>
                <span style={{ color: '#764ba2' }}>Care</span>
              </Typography>
              <Typography variant="subtitle1" sx={{ color: '#666', letterSpacing: 2 }}>
                Tu compañero de bienestar
              </Typography>
            </Box>
          </Box>
          <Typography variant="body2" sx={{ color: '#666', mt: 1 }}>
            {isLogin ? 'Inicia sesión para continuar' : 'Únete a nuestra comunidad'}
          </Typography>
        </Box>

        {/* Formulario */}
        <form onSubmit={handleSubmit}>
          {error && (
            <Alert 
              severity="error" 
              sx={{ mb: 3 }}
              onClose={() => setError('')}
            >
              {error}
            </Alert>
          )}

          {!isLogin && (
            <>
              <TextField
                fullWidth
                label="Nombre completo"
                value={name}
                onChange={(e) => setName(e.target.value)}
                sx={{ mb: 3 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonAdd />
                    </InputAdornment>
                  ),
                }}
              />
              
              <Typography variant="body2" sx={{ mb: 1, color: '#666' }}>
                ¿Con qué género te identificas?
              </Typography>
              
              <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
                {genderOptions.map((option) => (
                  <Button
                    key={option.value}
                    variant={gender === option.value ? "contained" : "outlined"}
                    onClick={() => setGender(option.value)}
                    sx={{
                      flex: 1,
                      background: gender === option.value ? option.color : 'transparent',
                      borderColor: option.color,
                      color: gender === option.value ? 'white' : option.color,
                      '&:hover': {
                        background: gender === option.value ? option.color : `${option.color}10`,
                        borderColor: option.color
                      }
                    }}
                  >
                    {option.label}
                  </Button>
                ))}
              </Box>
            </>
          )}

          <TextField
            fullWidth
            label="Correo electrónico"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            sx={{ mb: 3 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Email />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            fullWidth
            label="Contraseña"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            sx={{ mb: 3 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Lock />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowPassword(!showPassword)}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          {!isLogin && (
            <Typography variant="caption" sx={{ display: 'block', mb: 3, color: '#666' }}>
              Al registrarte, aceptas nuestros{' '}
              <Link href="#" sx={{ fontWeight: 'bold' }}>Términos de servicio</Link>{' '}
              y{' '}
              <Link href="#" sx={{ fontWeight: 'bold' }}>Política de privacidad</Link>
            </Typography>
          )}

          <Button
            fullWidth
            type="submit"
            variant="contained"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <LoginIcon />}
            sx={{
              py: 1.5,
              background: 'linear-gradient(90deg, #667eea, #764ba2)',
              borderRadius: 2,
              fontSize: '1.1rem',
              fontWeight: 600,
              '&:hover': {
                background: 'linear-gradient(90deg, #5a6fd8, #6a4390)',
                transform: 'translateY(-2px)',
                boxShadow: 4
              }
            }}
          >
            {loading ? 'Procesando...' : (isLogin ? 'Iniciar Sesión' : 'Crear Cuenta')}
          </Button>
        </form>

        <Divider sx={{ my: 3 }}>
          <Typography variant="body2" sx={{ color: '#999' }}>
            O
          </Typography>
        </Divider>

        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="body2" sx={{ color: '#666' }}>
            {isLogin ? '¿No tienes una cuenta?' : '¿Ya tienes una cuenta?'}
          </Typography>
          <Button
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
            }}
            sx={{
              mt: 1,
              color: '#667eea',
              fontWeight: 'bold'
            }}
          >
            {isLogin ? 'Regístrate aquí' : 'Inicia sesión aquí'}
          </Button>
        </Box>

        {/* Información adicional */}
        <Box sx={{ mt: 4, pt: 3, borderTop: '1px solid #eee' }}>
          <Typography variant="caption" sx={{ color: '#999', display: 'block', textAlign: 'center' }}>
            EmoCare AI • Tu bienestar emocional es nuestra prioridad
          </Typography>
          <Typography variant="caption" sx={{ color: '#999', display: 'block', textAlign: 'center', mt: 0.5 }}>
            © 2024 EmoCare AI • Todos los derechos reservados
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
}
