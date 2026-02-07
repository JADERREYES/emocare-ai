'use client';
import { Box, Container, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip } from '@mui/material';

export default function UsersHUD() {
    // Simulación de datos con estilos de estado
    const users = [
        { id: 'UX-001', name: 'Ferne', email: 'fer@emocare.ai', status: 'ACTIVE', link: '98%' },
        { id: 'UX-002', name: 'Alpha', email: 'test@emocare.ai', status: 'BANNED', link: '0%' },
    ];

    return (
        <Container maxWidth="xl" sx={{ py: 6 }}>
            <Typography variant="h4" sx={{ color: 'cyan', mb: 4, fontWeight: 'bold', letterSpacing: 3 }}>
        // REGISTRO_DE_ENLACES_NEURALES
            </Typography>

            <TableContainer component={Paper} sx={{
                bgcolor: 'rgba(5, 5, 10, 0.8)',
                border: '1px solid rgba(0, 240, 255, 0.2)',
                borderRadius: 0
            }}>
                <Table>
                    <TableHead sx={{ bgcolor: 'rgba(0, 240, 255, 0.05)' }}>
                        <TableRow>
                            <TableCell sx={{ color: 'cyan', borderBottom: '1px solid cyan' }}>ID_CODE</TableCell>
                            <TableCell sx={{ color: 'cyan', borderBottom: '1px solid cyan' }}>OPERADOR</TableCell>
                            <TableCell sx={{ color: 'cyan', borderBottom: '1px solid cyan' }}>ESTADO</TableCell>
                            <TableCell sx={{ color: 'cyan', borderBottom: '1px solid cyan' }}>SYNC_LVL</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {users.map((user) => (
                            <TableRow key={user.id} sx={{
                                '&:hover': { bgcolor: 'rgba(0, 240, 255, 0.02)' },
                                transition: '0.2s'
                            }}>
                                <TableCell sx={{ color: '#fff', borderBottom: '1px solid #111', fontFamily: 'monospace' }}>{user.id}</TableCell>
                                <TableCell sx={{ color: '#fff', borderBottom: '1px solid #111' }}>
                                    <Typography variant="body2">{user.name}</Typography>
                                    <Typography variant="caption" sx={{ opacity: 0.5 }}>{user.email}</Typography>
                                </TableCell>
                                <TableCell sx={{ borderBottom: '1px solid #111' }}>
                                    <Chip
                                        label={user.status}
                                        size="small"
                                        sx={{
                                            bgcolor: user.status === 'ACTIVE' ? 'rgba(0, 255, 157, 0.1)' : 'rgba(255, 0, 85, 0.1)',
                                            color: user.status === 'ACTIVE' ? '#00ff9d' : '#ff0055',
                                            border: `1px solid ${user.status === 'ACTIVE' ? '#00ff9d' : '#ff0055'}`,
                                            borderRadius: 0, fontSize: 10, fontWeight: 'bold'
                                        }}
                                    />
                                </TableCell>
                                <TableCell sx={{ color: 'cyan', borderBottom: '1px solid #111' }}>{user.link}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </Container>
    );
}