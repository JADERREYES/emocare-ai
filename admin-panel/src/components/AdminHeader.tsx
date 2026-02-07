'use client';

import { motion } from 'framer-motion';
import styles from './AdminHeader.module.css';

export default function AdminHeader() {
    return (
        <motion.header
            className={styles.header}
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
        >
            <div className={styles.left}>
                <span className={styles.logo}>🧠 EMOCARE</span>
                <span className={styles.mode}>MISSION CONTROL</span>
            </div>

            <div className={styles.right}>
                <span className={styles.statusDot} />
                <span>Conexión LIVE</span>
            </div>
        </motion.header>
    );
}
