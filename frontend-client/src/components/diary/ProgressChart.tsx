'use client';

import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Paper, Typography, Box } from '@mui/material';

const data = [
    { name: 'Lun', mood: 3 },
    { name: 'Mar', mood: 4 },
    { name: 'Mie', mood: 2 },
    { name: 'Jue', mood: 5 },
    { name: 'Vie', mood: 4 },
    { name: 'Sab', mood: 3 },
    { name: 'Dom', mood: 4 },
];

export default function ProgressChart() {
    return (
        <Paper elevation={3} sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="h6" gutterBottom>Tu Progreso Emocional</Typography>
            <Box sx={{ height: 300, width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis domain={[0, 5]} />
                        <Tooltip />
                        <Line type="monotone" dataKey="mood" stroke="#8884d8" strokeWidth={2} />
                    </LineChart>
                </ResponsiveContainer>
            </Box>
            <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
                Escala: 1 (Muy mal) - 5 (Muy bien)
            </Typography>
        </Paper>
    );
}
