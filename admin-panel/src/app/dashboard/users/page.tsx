'use client';
import { useState, useEffect } from 'react';
import {
    Box, Typography, Paper, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, Chip, Button, Container, CircularProgress
} from '@mui/material';
import api from '@/lib/api';

export default function UsersAdmin() {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await api.get('/admin/users');
            setUsers(res.data);
        } catch (error) {
            console.error("Error al cargar usuarios", error);
        } finally {
            setLoading(false);
        }
    };

    const handleBanToggle = async (id: string) => {
        try {
            await api.patch(`/admin/users/${id}/ban`);
            fetchUsers(); // Recargar lista
        } catch (error) {
            alert("Error al cambiar estado del usuario");
        }
    };

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}><CircularProgress /></Box>;

    return (
        <Container maxWidth="xl" sx={{ py: 4 }}>
            <Typography variant="h4" sx={{ mb: 4, color: '#fff', fontWeight: 'bold' }}>
                Gestión de <span style={{ color: '#00F0FF' }}>Usuarios</span>
            </Typography>

            <TableContainer component={Paper} sx={{ bgcolor: 'rgba(20,20,35,0.9)', border: '1px solid #333' }}>
                <Table>
                    <TableHead>
                        <TableRow sx={{ bgcolor: '#1a1a2e' }}>
                            <TableCell sx={{ color: '#00F0FF', fontWeight: 'bold' }}>Nombre / Email</TableCell>
                            <TableCell sx={{ color: '#00F0FF', fontWeight: 'bold' }}>Estado</TableCell>
                            <TableCell sx={{ color: '#00F0FF', fontWeight: 'bold' }}>Registro</TableCell>
                            <TableCell sx={{ color: '#00F0FF', fontWeight: 'bold', textAlign: 'right' }}>Acciones</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {users.map((user) => (
                            <TableRow key={user._id} sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.05)' } }}>
                                <TableCell sx={{ color: '#fff' }}>
                                    <Typography variant="body1">{user.name || 'Usuario Anónimo'}</Typography>
                                    <Typography variant="caption" color="#aaa">{user.email}</Typography>
                                </TableCell>
                                <TableCell>
                                    <Chip
                                        label={user.subscriptionStatus?.toUpperCase()}
                                        sx={{
                                            bgcolor: user.subscriptionStatus === 'active' ? '#00FF0022' : '#FFCC0022',
                                            color: user.subscriptionStatus === 'active' ? '#00FF00' : '#FFCC00',
                                            fontWeight: 'bold'
                                        }}
                                    />
                                </TableCell>
                                <TableCell sx={{ color: '#ccc' }}>
                                    {new Date(user.createdAt).toLocaleDateString()}
                                </TableCell>
                                <TableCell sx={{ textAlign: 'right' }}>
                                    <Button
                                        variant="outlined"
                                        color={user.subscriptionStatus === 'banned' ? 'success' : 'error'}
                                        size="small"
                                        onClick={() => handleBanToggle(user._id)}
                                    >
                                        {user.subscriptionStatus === 'banned' ? 'Habilitar' : 'Bloquear'}
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </Container>
    );
}