'use client';
import { useState, useEffect } from 'react';
import { Box, Typography, Button, TextField, Paper, List, ListItem, ListItemText, ListItemIcon } from '@mui/material';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import api from '@/lib/api';

export default function KnowledgePage() {
    const [file, setFile] = useState<File | null>(null);
    const [category, setCategory] = useState('');
    const [documents, setDocuments] = useState([]);

    useEffect(() => { loadDocs(); }, []);

    const loadDocs = () => api.get('/admin/knowledge').then(res => setDocuments(res.data));

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);
        formData.append('category', category);

        await api.post('/admin/knowledge/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });

        setFile(null);
        setCategory('');
        alert('Documento procesado e integrado a la IA');
        loadDocs();
    };

    return (
        <Box sx={{ p: 4, minHeight: '100vh', bgcolor: '#05050A', color: '#fff' }}>
            <Typography variant="h4" sx={{ mb: 3 }}>Entrenamiento de IA (RAG)</Typography>

            <Paper sx={{ p: 3, mb: 4, bgcolor: 'rgba(20,20,35,0.9)', border: '1px dashed #00F0FF' }}>
                <form onSubmit={handleUpload}>
                    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                        <Button variant="contained" component="label" startIcon={<UploadFileIcon />}>
                            Seleccionar PDF
                            <input hidden type="file" accept=".pdf,.docx" onChange={(e) => setFile(e.target.files?.[0] || null)} />
                        </Button>
                        <Typography>{file ? file.name : 'Ningún archivo seleccionado'}</Typography>

                        <TextField
                            label="Categoría (Ej: Ansiedad)"
                            variant="filled"
                            size="small"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            sx={{ bgcolor: 'rgba(255,255,255,0.1)', borderRadius: 1 }}
                        />

                        <Button type="submit" variant="contained" color="secondary" disabled={!file}>
                            Ingestar Conocimiento
                        </Button>
                    </Box>
                </form>
            </Paper>

            <Typography variant="h6" sx={{ mb: 2 }}>Documentos Activos</Typography>
            <List sx={{ bgcolor: 'rgba(20,20,35,0.5)' }}>
                {documents.map((doc: any) => (
                    <ListItem key={doc._id} divider>
                        <ListItemIcon><PictureAsPdfIcon color="primary" /></ListItemIcon>
                        <ListItemText
                            primary={doc.title}
                            secondary={`Categoría: ${doc.category} | Estado: ${doc.status}`}
                            secondaryTypographyProps={{ color: '#aaa' }}
                        />
                    </ListItem>
                ))}
            </List>
        </Box>
    );
}