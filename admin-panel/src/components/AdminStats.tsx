'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Box, Typography } from '@mui/material';

export default function AdminStats() {
    const [stats, setStats] = useState<any>(null);

    useEffect(() => {
        api.get('/users/stats').then(res => setStats(res.data));
    }, []);

    if (!stats) return null;

    return (
        <Box sx={{ mt: 4 }}>
            <Typography color="#00F0FF">Usuarios Totales: {stats.totalUsers}</Typography>
            <Typography color="#A0A0C0">Sesiones Activas: {stats.activeUsers}</Typography>
        </Box>
    );
}
