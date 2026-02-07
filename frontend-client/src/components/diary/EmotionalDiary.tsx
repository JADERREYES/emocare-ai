'use client';

import React, { useState } from 'react';
import { Box, Typography, Paper, TextField, Button, List, ListItem, ListItemText, Divider } from '@mui/material';

export default function EmotionalDiary() {
    const [entry, setEntry] = useState('');
    const [entries, setEntries] = useState([
        { date: '2026-01-25', text: 'Hoy me sentí un poco ansioso por el trabajo, pero el chatbot me ayudó a calmarme.' },
        { date: '2026-01-24', text: 'Día tranquilo. Practiqué la respiración guiada.' },
    ]);

    const handleSave = () => {
        if (!entry.trim()) return;
        const newEntry = {
            date: new Date().toISOString().split('T')[0],
            text: entry,
        };
        setEntries([newEntry, ...entries]);
        setEntry('');
    };

    return (
        <Box sx={{ p: 2 }}>
            <Typography variant="h5" gutterBottom>Diario Emocional</Typography>
            <Paper sx={{ p: 2, mb: 3 }}>
                <TextField
                    fullWidth
                    multiline
                    rows={4}
                    placeholder="¿Cómo te sientes hoy?"
                    value={entry}
                    onChange={(e) => setEntry(e.target.value)}
                    sx={{ mb: 2 }}
                />
                <Button variant="contained" onClick={handleSave} disabled={!entry.trim()}>
                    Guardar Reflexión
                </Button>
            </Paper>

            <Typography variant="h6" gutterBottom>Entradas Anteriores</Typography>
            <List>
                {entries.map((item, index) => (
                    <React.Fragment key={index}>
                        <ListItem alignItems="flex-start">
                            <ListItemText
                                primary={item.date}
                                secondary={item.text}
                            />
                        </ListItem>
                        <Divider component="li" />
                    </React.Fragment>
                ))}
            </List>
        </Box>
    );
}
