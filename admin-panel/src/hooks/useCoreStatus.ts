'use client';
import { useEffect, useState } from 'react';

type CoreStatus = 'stable' | 'attention' | 'intervention';

export function useCoreStatus() {
    const [status, setStatus] = useState<CoreStatus>('stable');
    const [alerts, setAlerts] = useState(0);

    useEffect(() => {
        const interval = setInterval(async () => {
            try {
                const res = await fetch('http://localhost:4000/admin/stats');
                const data = await res.json();

                setStatus(data.status);
                setAlerts(data.alerts);
            } catch {
                setStatus('attention');
            }
        }, 4000);

        return () => clearInterval(interval);
    }, []);

    return { status, alerts };
}
