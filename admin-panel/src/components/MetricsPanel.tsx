'use client';

import { motion } from 'framer-motion';
import styles from './MetricsPanel.module.css';

export default function MetricsPanel() {
    const metrics = [
        { label: 'Usuarios conectados', value: 1 },
        { label: 'Sesiones activas', value: 1 },
        { label: 'Estado emocional', value: 'Calma' },
    ];

    return (
        <div className={styles.panel}>
            {metrics.map((m) => (
                <motion.div
                    key={m.label}
                    className={styles.card}
                    whileHover={{ scale: 1.05 }}
                >
                    <span className={styles.label}>{m.label}</span>
                    <span className={styles.value}>{m.value}</span>
                </motion.div>
            ))}
        </div>
    );
}
