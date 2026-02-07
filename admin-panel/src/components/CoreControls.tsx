'use client';

export default function CoreControls() {
    async function send(status: string) {
        try {
            await fetch('http://localhost:4000/core/manual', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status }),
            });
        } catch (err) {
            console.error('Error enviando control manual', err);
        }
    }

    return (
        <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => send('stable')}>Estable</button>
            <button onClick={() => send('attention')}>Atención</button>
            <button onClick={() => send('intervention')}>Intervención</button>
        </div>
    );
}
