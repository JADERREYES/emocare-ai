// src/components/MetricsChart.tsx
'use client';

import {
    LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
} from 'recharts';
import { useMetrics } from '@/hooks/useMetrics';
import styles from './MetricsChart.module.css';

export default function MetricsChart() {
    const data = useMetrics().map(d => ({ ...d, t: new Date(d.timestamp).toLocaleTimeString() }));

    return (
        <div className={styles.panel}>
            <h3>📈 Actividad en Tiempo Real</h3>
            <div className={styles.chartWrap}>
                <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={data}>
                        <XAxis dataKey="t" hide />
                        <YAxis />
                        <Tooltip />
                        <Line type="monotone" dataKey="messagesLastHour" stroke="#00F0FF" strokeWidth={2} dot={false} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
