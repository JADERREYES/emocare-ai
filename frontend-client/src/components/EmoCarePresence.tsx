'use client';

import { usePresenceSocket } from '../hooks/usePresenceSocket';
import { useEmotion } from '../context/EmotionContext';
import styles from '../styles/sanctuary.module.css';

export default function EmoCarePresence() {
    const systemStatus = usePresenceSocket();
    const { emotion } = useEmotion();

    return (
        <div
            className={`${styles.core} ${styles[emotion]} ${styles[systemStatus]}`}
        />
    );
}
