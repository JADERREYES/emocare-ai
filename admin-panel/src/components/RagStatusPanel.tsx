'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';

export default function RagStatusPanel() {
    const [items, setItems] = useState<any[]>([]);

    useEffect(() => {
        api.get('/admin/knowledge').then(res => setItems(res.data));
    }, []);

    return (
        <div>
            <h3>📚 Base de Conocimiento</h3>
            <ul>
                {items.map(i => (
                    <li key={i.id}>
                        <strong>{i.title}</strong>
                        <div>{i.category}</div>
                    </li>
                ))}
            </ul>
        </div>
    );
}
