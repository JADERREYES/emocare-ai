'use client';

import { useState } from 'react';
import api from '@/lib/api';
import styles from './FileUploadPanel.module.css';

export default function FileUploadPanel() {
    const [file, setFile] = useState<File | null>(null);
    const [title, setTitle] = useState('');
    const [category, setCategory] = useState('');
    const [status, setStatus] = useState<string | null>(null);

    const upload = async () => {
        if (!file) {
            setStatus('Selecciona un archivo');
            return;
        }

        const form = new FormData();
        form.append('file', file);
        form.append('title', title);
        form.append('category', category);

        try {
            setStatus('Subiendo...');
            await api.post('/admin/knowledge/upload', form);
            setStatus('Archivo cargado correctamente');
            setFile(null);
            setTitle('');
            setCategory('');
        } catch (e: any) {
            setStatus(e.response?.data?.message || 'Error al subir');
        }
    };

    return (
        <div className={styles.panel}>
            <h3>📚 Base de Conocimiento</h3>

            <input
                type="text"
                placeholder="Título"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
            />

            <input
                type="text"
                placeholder="Categoría (ej: ansiedad)"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
            />

            <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
            />

            <button onClick={upload}>Subir Documento</button>

            {status && <p className={styles.status}>{status}</p>}
        </div>
    );
}
