'use client';

import { motion } from 'framer-motion';
import { useEmotion } from '../context/EmotionContext';
import styles from '../styles/sanctuary.module.css';

export default function EmoCareCoreMotion() {
    const { emotion } = useEmotion();

    return (
        <motion.div
            className={`${styles.core} ${styles[emotion]}`}
            animate={{
                scale: [1, 1.08, 1],
            }}
            transition={{
                duration: emotion === 'anxious' ? 2 : 5,
                repeat: Infinity,
                ease: 'easeInOut',
            }}
        />
    );
}
