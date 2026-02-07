import styles from '../styles/panels.module.css';

export default function LeftPanel() {
    return (
        <div className={styles.panel}>
            <h3>CONSCIENCIAS ACTIVAS</h3>
            <ul>
                <li>Calma ▓▓▓▓▓░</li>
                <li>Ansiedad ▓▓▓░░░</li>
                <li>Estrés ▓▓░░░░</li>
            </ul>
        </div>
    );
}
