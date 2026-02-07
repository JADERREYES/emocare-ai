'use client';

import { useState, useEffect, useCallback } from 'react';
import {
    Box,
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TablePagination,
    Chip,
    CircularProgress,
    Alert,
    IconButton,
    Tooltip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Card,
    CardContent,
    LinearProgress
} from '@mui/material';
import {
    BarChart3,
    Users,
    TrendingUp,
    Zap,
    Trash2,
    Eye,
    Activity,
    Mail
} from 'lucide-react';
import { api, UserStats } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';

interface User {
    _id: string;
    email: string;
    energy: string;
    wellnessScore: number;
    totalInteractions: number;
    lastActive: string;
    level: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

interface Filters {
    email: string;
    energy: string;
    minScore: number;
    maxScore: number;
    isActive: boolean;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
}

export default function AdminDashboard() {
    const { user: currentUser } = useAuth();
    const [stats, setStats] = useState<UserStats | null>(null);
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string>('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalUsers, setTotalUsers] = useState(0);

    // Filtros
    const [filters, setFilters] = useState<Filters>({
        email: '',
        energy: '',
        minScore: 0,
        maxScore: 100,
        isActive: true,
        sortBy: 'createdAt',
        sortOrder: 'desc'
    });

    // Estado para diálogo de confirmación
    const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; userId: string | null; userEmail: string }>({
        open: false,
        userId: null,
        userEmail: ''
    });

    const fetchData = useCallback(async () => {
        if (!currentUser) return;

        setLoading(true);
        setError('');

        try {
            // Obtener estadísticas
            const statsData = await api.getStats();
            setStats(statsData);

            // Obtener usuarios
            const usersData = await api.getUsers({
                ...filters,
                limit: rowsPerPage,
                page: page + 1
            });

            setUsers(usersData.users);
            setTotalUsers(usersData.total);
        } catch (err: any) {
            setError(err.message || 'Error al cargar datos');
            console.error('Error:', err);
        } finally {
            setLoading(false);
        }
    }, [filters, page, rowsPerPage, currentUser]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleChangePage = (event: unknown, newPage: number) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const handleDeleteClick = (userId: string, userEmail: string) => {
        setDeleteDialog({
            open: true,
            userId,
            userEmail
        });
    };

    const handleDeleteConfirm = async () => {
        if (!deleteDialog.userId) return;

        try {
            await api.deleteUser(deleteDialog.userId);
            await fetchData(); // Refrescar datos
            setDeleteDialog({ open: false, userId: null, userEmail: '' });
        } catch (err: any) {
            setError(err.message || 'Error al eliminar usuario');
        }
    };

    const handleDeleteCancel = () => {
        setDeleteDialog({ open: false, userId: null, userEmail: '' });
    };

    const exportData = () => {
        const dataStr = JSON.stringify(users, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
        const exportFileDefaultName = `emocare-users-${new Date().toISOString().split('T')[0]}.json`;

        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
    };

    const getEnergyColor = (energy: string) => {
        switch (energy) {
            case 'masculina': return '#06b6d4';
            case 'femenina': return '#ec4899';
            case 'fluida': return '#8b5cf6';
            default: return '#10b981';
        }
    };

    const getEnergyLabel = (energy: string) => {
        switch (energy) {
            case 'masculina': return 'Masculina 🔥';
            case 'femenina': return 'Femenina 🌸';
            case 'fluida': return 'Fluida 🌊';
            default: return 'Personalizada ✨';
        }
    };

    const getWellnessColor = (score: number) => {
        if (score >= 70) return '#10b981';
        if (score >= 40) return '#f59e0b';
        return '#ef4444';
    };

    if (loading && !stats) {
        return (
            <Box sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100vh',
                background: '#09090b'
            }}>
                <CircularProgress sx={{ color: '#06b6d4' }} />
            </Box>
        );
    }

    return (
        <Box sx={{
            p: { xs: 2, md: 4 },
            minHeight: '100vh',
            background: 'radial-gradient(circle at 50% 0%, rgba(9, 9, 11, 0.8) 0%, #09090b 100%)',
            color: 'white'
        }}>
            {/* Header */}
            <Box sx={{ mb: 6 }}>
                <Typography variant="h3" sx={{
                    fontWeight: 900,
                    mb: 2,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2
                }}>
                    <BarChart3 style={{ color: '#06b6d4' }} size={40} />
                    Panel de Control Neural
                </Typography>
                <Typography variant="body1" sx={{ color: '#94a3b8', maxWidth: 600 }}>
                    Monitoreo en tiempo real del bienestar emocional de la comunidad EmoCare AI
                </Typography>
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 4, borderRadius: '12px' }}>
                    {error}
                </Alert>
            )}

            {/* Stats Cards */}
            {stats && (
                <Box sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr 1fr' },
                    gap: 3,
                    mb: 6
                }}>
                    <Card sx={{
                        background: 'rgba(255, 255, 255, 0.03)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: '20px',
                        height: '100%'
                    }}>
                        <CardContent sx={{ p: 3 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                <Box sx={{
                                    p: 1.5,
                                    borderRadius: '12px',
                                    background: 'rgba(6, 182, 212, 0.1)',
                                    mr: 2
                                }}>
                                    <Users size={24} color="#06b6d4" />
                                </Box>
                                <Typography variant="body2" sx={{ color: '#94a3b8' }}>
                                    Total Usuarios
                                </Typography>
                            </Box>
                            <Typography variant="h4" sx={{ fontWeight: 700, color: 'white' }}>
                                {stats.totalUsers}
                            </Typography>
                            <LinearProgress
                                variant="determinate"
                                value={100}
                                sx={{
                                    mt: 2,
                                    height: 4,
                                    borderRadius: 2,
                                    background: 'rgba(255, 255, 255, 0.1)',
                                    '& .MuiLinearProgress-bar': {
                                        background: 'linear-gradient(90deg, #06b6d4, #8b5cf6)',
                                        borderRadius: 2
                                    }
                                }}
                            />
                        </CardContent>
                    </Card>

                    <Card sx={{
                        background: 'rgba(255, 255, 255, 0.03)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: '20px',
                        height: '100%'
                    }}>
                        <CardContent sx={{ p: 3 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                <Box sx={{
                                    p: 1.5,
                                    borderRadius: '12px',
                                    background: 'rgba(236, 72, 153, 0.1)',
                                    mr: 2
                                }}>
                                    <TrendingUp size={24} color="#ec4899" />
                                </Box>
                                <Typography variant="body2" sx={{ color: '#94a3b8' }}>
                                    Bienestar Promedio
                                </Typography>
                            </Box>
                            <Typography variant="h4" sx={{ fontWeight: 700, color: 'white' }}>
                                {stats.avgWellnessScore}%
                            </Typography>
                            <LinearProgress
                                variant="determinate"
                                value={stats.avgWellnessScore}
                                sx={{
                                    mt: 2,
                                    height: 4,
                                    borderRadius: 2,
                                    background: 'rgba(255, 255, 255, 0.1)',
                                    '& .MuiLinearProgress-bar': {
                                        background: 'linear-gradient(90deg, #ec4899, #8b5cf6)',
                                        borderRadius: 2
                                    }
                                }}
                            />
                        </CardContent>
                    </Card>

                    <Card sx={{
                        background: 'rgba(255, 255, 255, 0.03)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: '20px',
                        height: '100%'
                    }}>
                        <CardContent sx={{ p: 3 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                <Box sx={{
                                    p: 1.5,
                                    borderRadius: '12px',
                                    background: 'rgba(139, 92, 246, 0.1)',
                                    mr: 2
                                }}>
                                    <Activity size={24} color="#8b5cf6" />
                                </Box>
                                <Typography variant="body2" sx={{ color: '#94a3b8' }}>
                                    Interacciones
                                </Typography>
                            </Box>
                            <Typography variant="h4" sx={{ fontWeight: 700, color: 'white' }}>
                                {stats.totalInteractions}
                            </Typography>
                            <LinearProgress
                                variant="determinate"
                                value={Math.min(100, stats.totalInteractions / 100)}
                                sx={{
                                    mt: 2,
                                    height: 4,
                                    borderRadius: 2,
                                    background: 'rgba(255, 255, 255, 0.1)',
                                    '& .MuiLinearProgress-bar': {
                                        background: 'linear-gradient(90deg, #8b5cf6, #06b6d4)',
                                        borderRadius: 2
                                    }
                                }}
                            />
                        </CardContent>
                    </Card>

                    <Card sx={{
                        background: 'rgba(255, 255, 255, 0.03)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: '20px',
                        height: '100%'
                    }}>
                        <CardContent sx={{ p: 3 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                <Box sx={{
                                    p: 1.5,
                                    borderRadius: '12px',
                                    background: 'rgba(16, 185, 129, 0.1)',
                                    mr: 2
                                }}>
                                    <Zap size={24} color="#10b981" />
                                </Box>
                                <Typography variant="body2" sx={{ color: '#94a3b8' }}>
                                    Activos Hoy
                                </Typography>
                            </Box>
                            <Typography variant="h4" sx={{ fontWeight: 700, color: 'white' }}>
                                {stats.activeUsers}
                            </Typography>
                            <LinearProgress
                                variant="determinate"
                                value={(stats.activeUsers / stats.totalUsers) * 100 || 0}
                                sx={{
                                    mt: 2,
                                    height: 4,
                                    borderRadius: 2,
                                    background: 'rgba(255, 255, 255, 0.1)',
                                    '& .MuiLinearProgress-bar': {
                                        background: 'linear-gradient(90deg, #10b981, #06b6d4)',
                                        borderRadius: 2
                                    }
                                }}
                            />
                        </CardContent>
                    </Card>
                </Box>
            )}

            {/* Tabla de Usuarios */}
            <Paper sx={{
                overflow: 'hidden',
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '20px'
            }}>
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow sx={{ background: 'rgba(255, 255, 255, 0.05)' }}>
                                <TableCell sx={{ color: '#94a3b8', fontWeight: 600, borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <Mail size={16} />
                                        Usuario
                                    </Box>
                                </TableCell>
                                <TableCell sx={{ color: '#94a3b8', fontWeight: 600, borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                                    Energía
                                </TableCell>
                                <TableCell sx={{ color: '#94a3b8', fontWeight: 600, borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                                    Bienestar
                                </TableCell>
                                <TableCell sx={{ color: '#94a3b8', fontWeight: 600, borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                                    Interacciones
                                </TableCell>
                                <TableCell sx={{ color: '#94a3b8', fontWeight: 600, borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                                    Nivel
                                </TableCell>
                                <TableCell sx={{ color: '#94a3b8', fontWeight: 600, borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                                    Última Actividad
                                </TableCell>
                                <TableCell sx={{ color: '#94a3b8', fontWeight: 600, borderColor: 'rgba(255, 255, 255, 0.1)', textAlign: 'center' }}>
                                    Acciones
                                </TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center" sx={{ py: 8, borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                                        <CircularProgress sx={{ color: '#06b6d4' }} />
                                        <Typography sx={{ mt: 2, color: '#94a3b8' }}>
                                            Cargando usuarios...
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : users.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center" sx={{ py: 8, borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                                        <Typography sx={{ color: '#94a3b8' }}>
                                            No se encontraron usuarios con los filtros seleccionados
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                users.map((user) => (
                                    <TableRow
                                        key={user._id}
                                        sx={{
                                            '&:hover': { background: 'rgba(255, 255, 255, 0.02)' },
                                            borderColor: 'rgba(255, 255, 255, 0.1)'
                                        }}
                                    >
                                        <TableCell sx={{ color: 'white', borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                                            <Box>
                                                <Typography sx={{ fontWeight: 500 }}>
                                                    {user.email}
                                                </Typography>
                                                <Typography variant="caption" sx={{ color: '#94a3b8' }}>
                                                    ID: {user._id.substring(0, 8)}...
                                                </Typography>
                                            </Box>
                                        </TableCell>

                                        <TableCell sx={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                                            <Chip
                                                label={getEnergyLabel(user.energy)}
                                                size="small"
                                                sx={{
                                                    background: `${getEnergyColor(user.energy)}20`,
                                                    color: getEnergyColor(user.energy),
                                                    fontWeight: 600,
                                                    border: `1px solid ${getEnergyColor(user.energy)}30`
                                                }}
                                            />
                                        </TableCell>

                                        <TableCell sx={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                <Box sx={{ flexGrow: 1 }}>
                                                    <LinearProgress
                                                        variant="determinate"
                                                        value={user.wellnessScore}
                                                        sx={{
                                                            height: 8,
                                                            borderRadius: 4,
                                                            background: 'rgba(255, 255, 255, 0.1)',
                                                            '& .MuiLinearProgress-bar': {
                                                                background: getWellnessColor(user.wellnessScore),
                                                                borderRadius: 4
                                                            }
                                                        }}
                                                    />
                                                </Box>
                                                <Typography sx={{
                                                    color: getWellnessColor(user.wellnessScore),
                                                    fontWeight: 600,
                                                    minWidth: 40
                                                }}>
                                                    {user.wellnessScore}%
                                                </Typography>
                                            </Box>
                                        </TableCell>

                                        <TableCell sx={{ color: 'white', borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <Activity size={16} color="#8b5cf6" />
                                                {user.totalInteractions}
                                            </Box>
                                        </TableCell>

                                        <TableCell sx={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                                            <Chip
                                                label={user.level}
                                                size="small"
                                                sx={{
                                                    background: 'rgba(139, 92, 246, 0.1)',
                                                    color: '#8b5cf6',
                                                    fontWeight: 600,
                                                    textTransform: 'capitalize'
                                                }}
                                            />
                                        </TableCell>

                                        <TableCell sx={{ color: '#94a3b8', borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                                            {new Date(user.lastActive).toLocaleDateString('es-ES', {
                                                day: '2-digit',
                                                month: 'short',
                                                year: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit'
                                            })}
                                        </TableCell>

                                        <TableCell sx={{ borderColor: 'rgba(255, 255, 255, 0.1)', textAlign: 'center' }}>
                                            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
                                                <Tooltip title="Ver detalles">
                                                    <IconButton
                                                        size="small"
                                                        sx={{
                                                            background: 'rgba(6, 182, 212, 0.1)',
                                                            color: '#06b6d4',
                                                            '&:hover': { background: 'rgba(6, 182, 212, 0.2)' }
                                                        }}
                                                    >
                                                        <Eye size={16} />
                                                    </IconButton>
                                                </Tooltip>

                                                <Tooltip title="Eliminar usuario">
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => handleDeleteClick(user._id, user.email)}
                                                        sx={{
                                                            background: 'rgba(239, 68, 68, 0.1)',
                                                            color: '#ef4444',
                                                            '&:hover': { background: 'rgba(239, 68, 68, 0.2)' }
                                                        }}
                                                    >
                                                        <Trash2 size={16} />
                                                    </IconButton>
                                                </Tooltip>
                                            </Box>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>

                <TablePagination
                    component="div"
                    count={totalUsers}
                    page={page}
                    onPageChange={handleChangePage}
                    rowsPerPage={rowsPerPage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                    rowsPerPageOptions={[5, 10, 25, 50]}
                    sx={{
                        color: '#94a3b8',
                        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                        '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
                            color: '#94a3b8'
                        },
                        '& .MuiTablePagination-actions button': {
                            color: '#94a3b8'
                        },
                        '& .MuiTablePagination-select': {
                            color: 'white',
                            '& .MuiSvgIcon-root': { color: '#94a3b8' }
                        }
                    }}
                />
            </Paper>

            {/* Diálogo de Confirmación para Eliminar */}
            <Dialog
                open={deleteDialog.open}
                onClose={handleDeleteCancel}
                PaperProps={{
                    sx: {
                        background: 'rgba(9, 9, 11, 0.95)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: '20px',
                        color: 'white'
                    }
                }}
            >
                <DialogTitle sx={{ fontWeight: 700 }}>
                    Confirmar Eliminación
                </DialogTitle>
                <DialogContent>
                    <Typography sx={{ color: '#94a3b8' }}>
                        ¿Estás seguro de que deseas eliminar al usuario <strong>{deleteDialog.userEmail}</strong>?
                    </Typography>
                    <Alert severity="warning" sx={{ mt: 2, borderRadius: '12px' }}>
                        Esta acción no se puede deshacer. Todos los datos del usuario serán eliminados permanentemente.
                    </Alert>
                </DialogContent>
                <DialogActions sx={{ p: 3, pt: 0 }}>
                    <Button
                        onClick={handleDeleteCancel}
                        sx={{
                            color: '#94a3b8',
                            '&:hover': { color: 'white' }
                        }}
                    >
                        Cancelar
                    </Button>
                    <Button
                        onClick={handleDeleteConfirm}
                        variant="contained"
                        sx={{
                            background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                            '&:hover': {
                                background: 'linear-gradient(135deg, #dc2626, #b91c1c)',
                            }
                        }}
                    >
                        Eliminar Permanentemente
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}