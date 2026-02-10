'use client';
import { useState, useEffect } from 'react';
import {
    Box, Typography, Paper, Button, TextField, MenuItem,
    LinearProgress, Alert, Container
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DeleteIcon from '@mui/icons-material/Delete';
import api from '@/lib/api';

export default function KnowledgeManager() {
    const [file, setFile] = useState<File | null>(null);
    const [category, setCategory] = useState('General');
    const [loading, setLoading] = useState(false);
    const [history, setHistory] = useState<any[]>([]);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    useEffect(() => { loadHistory(); }, [loading]);

    const loadHistory = async () => {
        try {
            const res = await api.get('/admin/knowledge');
            setHistory(res.data);
        } catch (e) { console.error(e); }
    };

    const handleUpload = async () => {
        if (!file) return;
        setLoading(true);
        const formData = new FormData();
        formData.append('file', file);
        formData.append('category', category);
        formData.append('title', file.name);

        try {
            await api.post('/admin/knowledge/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setMessage({ type: 'success', text: 'Documento en proceso de ingesta.' });
            setFile(null);
        } catch (error) {
            setMessage({ type: 'error', text: 'Error al subir.' });
        } finally { setLoading(false); }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('¿Eliminar este conocimiento?')) return;
        try {
            await api.delete(`/admin/knowledge/${id}`);
            loadHistory();
        } catch (e) { alert('Error al eliminar'); }
    };

    return (
        <Container maxWidth="xl" sx={{ py: 4 }}>
            <Typography variant="h4" sx={{ mb: 4, color: '#fff', fontWeight: 'bold' }}>
                Gestor de <span style={{ color: '#7000FF' }}>Conocimiento IA</span>
            </Typography>

            <Paper sx={{ p: 4, bgcolor: 'rgba(20,20,35,0.9)', border: '1px solid #7000FF', maxWidth: 600, mb: 4 }}>
                <TextField
                    select fullWidth label="Categoría" value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    sx={{ mb: 3, bgcolor: '#1a1a2e', input: { color: 'white' } }}
                >
                    {['General', 'Ansiedad', 'Depresión', 'Duelo'].map(cat => (
                        <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                    ))}
                </TextField>

                <Button
                    variant="contained" component="label" fullWidth startIcon={<CloudUploadIcon />}
                    sx={{ mb: 3, bgcolor: '#7000FF' }}
                >
                    {file ? file.name : "Seleccionar PDF/DOCX"}
                    <input type="file" hidden onChange={(e) => setFile(e.target.files?.[0] || null)} />
                </Button>

                {loading && <LinearProgress sx={{ mb: 2 }} />}
                {message && <Alert severity={message.type} sx={{ mb: 2 }}>{message.text}</Alert>}

                <Button
                    variant="contained" color="success" fullWidth
                    disabled={!file || loading} onClick={handleUpload}
                >
                    Iniciar Ingesta Segura
                </Button>
            </Paper>

            <Paper sx={{ bgcolor: 'rgba(20,20,35,0.8)', p: 3 }}>
                <Typography variant="h6" color="#fff" sx={{ mb: 2 }}>Historial</Typography>
                <Box sx={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', color: '#ccc', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid #444', textAlign: 'left' }}>
                                <th style={{ padding: '12px' }}>Título</th>
                                <th>Estado</th>
                                <th style={{ textAlign: 'right' }}>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {history.map((item) => (
                                <tr key={item._id} style={{ borderBottom: '1px solid #222' }}>
                                    <td style={{ padding: '12px' }}>{item.title}</td>
                                    <td>
                                        <Box component="span" sx={{
                                            color: item.status === 'processed' ? '#00FF00' : '#FFCC00',
                                            fontSize: '0.75rem', fontWeight: 'bold'
                                        }}>
                                            {item.status.toUpperCase()}
                                        </Box>
                                    </td>
                                    <td style={{ textAlign: 'right' }}>
                                        <Button
                                            size="small" color="error"
                                            startIcon={<DeleteIcon />}
                                            onClick={() => handleDelete(item._id)}
                                        >Eliminar</Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </Box>
            </Paper>
        </Container>
    );
}