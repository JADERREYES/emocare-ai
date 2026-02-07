'use client';

import { useEmotion } from '../context/EmotionContext';
import styles from '../styles/sanctuary.module.css';

export default function EmoCareCore() {
    const { emotion } = useEmotion();

    return (
        <div className={`${styles.core} ${styles[emotion]}`} />
    );
}
