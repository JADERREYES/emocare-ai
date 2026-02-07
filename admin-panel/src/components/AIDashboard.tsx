'use client';

import { motion } from 'framer-motion';
import styles from './AIDashboard.module.css';

export default function AIDashboard({
    confidence,
    sources,
}: {
    confidence: number;
    sources: string[];
}) {
    return (
        <div className={styles.panel}>
            <h3>🧠 Confianza IA</h3>

            <motion.div
                className={styles.score}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.6 }}
            >
                {(confidence * 100).toFixed(1)}%
            </motion.div>

            <h4>Fuentes clínicas</h4>
            <ul>
                {sources.map((s, i) => (
                    <li key={i}>{s}</li>
                ))}
            </ul>
        </div>
    );
}
