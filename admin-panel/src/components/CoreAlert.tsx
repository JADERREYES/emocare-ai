'use client';

import { useCore } from '../hooks/useCore';
import { useEffect } from 'react';

export default function CoreAlert() {
    const { status } = useCore();

    useEffect(() => {
        if (status !== 'stable') {
            console.warn('⚠️ Cambio crítico:', status);
        }
    }, [status]);

    return (
        <>
            <h3>ALERTAS</h3>
            <p>Estado actual: {status.toUpperCase()}</p>
        </>
    );
}
