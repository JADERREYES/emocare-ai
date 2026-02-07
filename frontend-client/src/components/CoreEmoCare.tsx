'use client';

import styles from '@/styles/core.module.css';
import { useCore } from '@/context/CoreContext';

export default function CoreEmoCare() {
    const core = useCore();

    const status = core?.status ?? 'stable';

    const allowed = ['stable', 'attention', 'intervention'];
    const cssKey = allowed.includes(status) ? status : 'stable';

    return (
        <div className={styles.coreWrap} aria-label="Núcleo EmoCare">
            <div className={`${styles.coreSphere} ${styles[cssKey]}`} />
            <p className={styles.coreStatus}>
                NÚCLEO {cssKey.toUpperCase()}
            </p>
        </div>
    );
}
