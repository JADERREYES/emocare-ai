'use client';

import { useCore } from '../context/CoreContext';
import styles from '../styles/header.module.css';

export default function Header() {
    const { status } = useCore();

    const label = {
        stable: 'EMOCARE CORE — ESTADO ESTABLE',
        attention: 'EMOCARE CORE — ATENCIÓN ACTIVA',
        intervention: 'EMOCARE CORE — INTERVENCIÓN',
    };

    return (
        <header className={`${styles.header} ${styles[status]}`}>
            {label[status]}
        </header>
    );
}
