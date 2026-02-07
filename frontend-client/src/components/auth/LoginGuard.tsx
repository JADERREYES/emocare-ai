'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { CircularProgress, Box, Button, Typography, Container, TextField, Paper, Alert } from '@mui/material';
import LoginIcon from '@mui/icons-material/Login';
import PsychologyAltIcon from '@mui/icons-material/PsychologyAlt';
import FemaleIcon from '@mui/icons-material/Female';
import MaleIcon from '@mui/icons-material/Male';
import TransgenderIcon from '@mui/icons-material/Transgender';
import PublicIcon from '@mui/icons-material/Public';

interface EnergyOption {
    value: 'masculina' | 'femenina' | 'fluida' | 'otra';
    label: string;
    icon: React.ReactNode;
    color: string;
    description: string;
}

const energyOptions: EnergyOption[] = [
    {
        value: 'masculina',
        label: 'Energía Masculina',
        icon: <MaleIcon />,
        color: '#06b6d4',
        description: 'Fuerza, acción, lógica, protección'
    },
    {
        value: 'femenina',
        label: 'Energía Femenina',
        icon: <FemaleIcon />,
        color: '#ec4899',
        description: 'Intuición, creatividad, cuidado, conexión'
    },
    {
        value: 'fluida',
        label: 'Energía Fluida',
        icon: <TransgenderIcon />,
        color: '#8b5cf6',
        description: 'Adaptabilidad, balance, evolución'
    },
    {
        value: 'otra',
        label: 'Energía Personalizada',
        icon: <PublicIcon />,
        color: '#10b981',
        description: 'Define tu propia energía única'
    }
];

export default function LoginGuard({ children }: { children: React.ReactNode }) {
    const { isAuthenticated, isLoading, syncUser, error } = useAuth();
    const [step, setStep] = useState<'email' | 'energy'>('email');
    const [email, setEmail] = useState('');
    const [selectedEnergy, setSelectedEnergy] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [localError, setLocalError] = useState<string>('');

    useEffect(() => {
        // Resetear estado cuando hay error
        if (error) {
            setLocalError(error);
        }
    }, [error]);

    const validateEmail = (email: string): boolean => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    const handleEmailSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setLocalError('');

        if (!validateEmail(email)) {
            setLocalError('Por favor, ingresa un email válido');
            return;
        }

        setStep('energy');
    };

    const handleEnergySelect = async (energy: string) => {
        setLocalError('');
        setSelectedEnergy(energy);

        setIsSubmitting(true);
        try {
            await syncUser(email, energy);
            // La redirección será manejada por el hook useAuth
        } catch (err: any) {
            setLocalError(err.message || 'Error al sincronizar con el servidor');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) {
        return (
            <Container sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100vh',
                background: 'radial-gradient(circle at 50% 50%, rgba(9, 9, 11, 0.8) 0%, #09090b 100%)'
            }}>
                <Box sx={{ textAlign: 'center' }}>
                    <CircularProgress
                        size={60}
                        sx={{
                            color: '#06b6d4',
                            mb: 3,
                            '& .MuiCircularProgress-circle': {
                                strokeLinecap: 'round',
                            }
                        }}
                    />
                    <Typography variant="h6" sx={{ color: '#94a3b8', mt: 2 }}>
                        Conectando con el núcleo emocional...
                    </Typography>
                </Box>
            </Container>
        );
    }

    if (!isAuthenticated) {
        return (
            <Container maxWidth="md" sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                py: 8,
                background: 'linear-gradient(135deg, rgba(9, 9, 11, 0.95) 0%, rgba(9, 9, 11, 0.98) 100%)'
            }}>
                <Paper elevation={24} sx={{
                    width: '100%',
                    overflow: 'hidden',
                    background: 'rgba(255, 255, 255, 0.03)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '2rem',
                }}>
                    <Box sx={{ p: { xs: 3, md: 6 } }}>
                        {/* Header */}
                        <Box sx={{ textAlign: 'center', mb: 6 }}>
                            <Box sx={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: 80,
                                height: 80,
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, #06b6d4, #8b5cf6)',
                                mb: 3,
                                boxShadow: '0 0 40px rgba(6, 182, 212, 0.3)'
                            }}>
                                <PsychologyAltIcon sx={{ fontSize: 40, color: 'white' }} />
                            </Box>
                            <Typography variant="h3" sx={{
                                fontWeight: 900,
                                background: 'linear-gradient(135deg, #06b6d4, #ec4899)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                mb: 1
                            }}>
                                EmoCare AI
                            </Typography>
                            <Typography variant="body1" sx={{ color: '#94a3b8', maxWidth: 500, mx: 'auto' }}>
                                Tu compañero inteligente para el bienestar emocional
                            </Typography>
                        </Box>

                        {/* Steps */}
                        {step === 'email' ? (
                            <Box component="form" onSubmit={handleEmailSubmit}>
                                <Typography variant="h5" sx={{
                                    fontWeight: 600,
                                    mb: 3,
                                    textAlign: 'center',
                                    color: 'white'
                                }}>
                                    Comienza tu viaje emocional
                                </Typography>

                                {localError && (
                                    <Alert severity="error" sx={{ mb: 3, borderRadius: '12px' }}>
                                        {localError}
                                    </Alert>
                                )}

                                <TextField
                                    fullWidth
                                    type="email"
                                    label="Tu email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="tu@email.com"
                                    sx={{ mb: 3 }}
                                    InputProps={{
                                        sx: {
                                            borderRadius: '14px',
                                            background: 'rgba(255, 255, 255, 0.05)',
                                            border: '1px solid rgba(255, 255, 255, 0.1)',
                                            color: 'white',
                                            '&:hover': {
                                                borderColor: 'rgba(6, 182, 212, 0.5)',
                                            },
                                            '&.Mui-focused': {
                                                borderColor: '#06b6d4',
                                                boxShadow: '0 0 0 2px rgba(6, 182, 212, 0.1)',
                                            }
                                        }
                                    }}
                                    InputLabelProps={{
                                        sx: { color: '#94a3b8' }
                                    }}
                                />

                                <Button
                                    fullWidth
                                    type="submit"
                                    variant="contained"
                                    size="large"
                                    sx={{
                                        py: 1.8,
                                        borderRadius: '14px',
                                        background: 'linear-gradient(135deg, #06b6d4, #8b5cf6)',
                                        fontWeight: 600,
                                        fontSize: '1.1rem',
                                        '&:hover': {
                                            background: 'linear-gradient(135deg, #0891b2, #7c3aed)',
                                            transform: 'translateY(-2px)',
                                            boxShadow: '0 10px 25px rgba(6, 182, 212, 0.3)',
                                        },
                                        transition: 'all 0.3s ease'
                                    }}
                                >
                                    Continuar al Núcleo
                                </Button>
                            </Box>
                        ) : (
                            <Box>
                                <Typography variant="h5" sx={{
                                    fontWeight: 600,
                                    mb: 1,
                                    textAlign: 'center',
                                    color: 'white'
                                }}>
                                    Selecciona tu energía
                                </Typography>

                                <Typography variant="body2" sx={{
                                    textAlign: 'center',
                                    color: '#94a3b8',
                                    mb: 4
                                }}>
                                    Esto nos ayuda a personalizar tu experiencia
                                </Typography>

                                {localError && (
                                    <Alert severity="error" sx={{ mb: 3, borderRadius: '12px' }}>
                                        {localError}
                                    </Alert>
                                )}

                                <Box sx={{
                                    display: 'grid',
                                    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr 1fr' },
                                    gap: 2,
                                    mb: 4
                                }}>
                                    {energyOptions.map((option) => (
                                        <Button
                                            key={option.value}
                                            variant="outlined"
                                            onClick={() => handleEnergySelect(option.value)}
                                            disabled={isSubmitting}
                                            sx={{
                                                p: 3,
                                                borderRadius: '16px',
                                                border: '2px solid',
                                                borderColor: selectedEnergy === option.value
                                                    ? option.color
                                                    : 'rgba(255, 255, 255, 0.1)',
                                                background: selectedEnergy === option.value
                                                    ? `${option.color}15`
                                                    : 'rgba(255, 255, 255, 0.03)',
                                                color: selectedEnergy === option.value ? option.color : '#94a3b8',
                                                textTransform: 'none',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                height: '100%',
                                                minHeight: 140,
                                                transition: 'all 0.3s ease',
                                                '&:hover': {
                                                    borderColor: option.color,
                                                    background: `${option.color}20`,
                                                    transform: 'translateY(-4px)',
                                                    boxShadow: `0 10px 25px ${option.color}20`,
                                                },
                                                '&:disabled': {
                                                    opacity: 0.5,
                                                    cursor: 'not-allowed'
                                                }
                                            }}
                                        >
                                            <Box sx={{
                                                fontSize: 32,
                                                mb: 1.5,
                                                color: option.color
                                            }}>
                                                {option.icon}
                                            </Box>
                                            <Typography variant="subtitle1" sx={{
                                                fontWeight: 600,
                                                mb: 0.5
                                            }}>
                                                {option.label}
                                            </Typography>
                                            <Typography variant="caption" sx={{
                                                color: selectedEnergy === option.value ? option.color : '#64748b',
                                                textAlign: 'center',
                                                lineHeight: 1.2
                                            }}>
                                                {option.description}
                                            </Typography>
                                        </Button>
                                    ))}
                                </Box>

                                <Box sx={{ display: 'flex', gap: 2 }}>
                                    <Button
                                        fullWidth
                                        variant="outlined"
                                        onClick={() => setStep('email')}
                                        disabled={isSubmitting}
                                        sx={{
                                            py: 1.5,
                                            borderRadius: '14px',
                                            borderColor: 'rgba(255, 255, 255, 0.2)',
                                            color: '#94a3b8',
                                            '&:hover': {
                                                borderColor: 'rgba(255, 255, 255, 0.3)',
                                            }
                                        }}
                                    >
                                        Volver
                                    </Button>

                                    <Button
                                        fullWidth
                                        variant="contained"
                                        disabled={!selectedEnergy || isSubmitting}
                                        onClick={() => selectedEnergy && handleEnergySelect(selectedEnergy)}
                                        sx={{
                                            py: 1.5,
                                            borderRadius: '14px',
                                            background: 'linear-gradient(135deg, #06b6d4, #8b5cf6)',
                                            fontWeight: 600,
                                            '&:hover': {
                                                background: 'linear-gradient(135deg, #0891b2, #7c3aed)',
                                                transform: 'translateY(-2px)',
                                                boxShadow: '0 10px 25px rgba(6, 182, 212, 0.3)',
                                            },
                                            '&:disabled': {
                                                background: 'rgba(255, 255, 255, 0.1)',
                                                color: 'rgba(255, 255, 255, 0.3)'
                                            },
                                            transition: 'all 0.3s ease'
                                        }}
                                    >
                                        {isSubmitting ? (
                                            <CircularProgress size={24} sx={{ color: 'white' }} />
                                        ) : (
                                            'Completar Conexión'
                                        )}
                                    </Button>
                                </Box>
                            </Box>
                        )}

                        {/* Footer */}
                        <Box sx={{ mt: 6, pt: 4, borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
                            <Typography variant="caption" sx={{
                                color: '#64748b',
                                textAlign: 'center',
                                display: 'block'
                            }}>
                                Al continuar, aceptas nuestros {' '}
                                <Box component="span" sx={{ color: '#06b6d4', cursor: 'pointer' }}>
                                    Términos de Servicio
                                </Box>
                                {' '} y {' '}
                                <Box component="span" sx={{ color: '#06b6d4', cursor: 'pointer' }}>
                                    Política de Privacidad
                                </Box>
                            </Typography>
                        </Box>
                    </Box>
                </Paper>
            </Container>
        );
    }

    // Si está autenticado, mostrar la aplicación principal
    return <>{children}</>;
}