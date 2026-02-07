'use client';

import { motion } from 'framer-motion';
import { useCore } from '@/hooks/useCore';
import styles from './CoreEmoCare.module.css';

export default function CoreEmoCare() {
    const { status } = useCore();

    return (
        <motion.div
            className={styles.wrap}
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ repeat: Infinity, duration: 4 }}
        >
            <motion.div
                className={`${styles.core} ${styles[status]}`}
                animate={{ boxShadow: ['0 0 20px #0ff', '0 0 60px #0ff'] }}
                transition={{ repeat: Infinity, duration: 2 }}
            />
            <p className={styles.label}>NÚCLEO {status.toUpperCase()}</p>
        </motion.div>
    );
}
