'use client';

import { useEffect, useState } from 'react';

type SubscriptionStatus = 'trial' | 'active' | 'expired' | 'banned';

type User = {
    name: string;
    email: string;
    subscriptionStatus?: SubscriptionStatus;
};

export default function DashboardPage() {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');

        if (!token) {
            window.location.href = '/login';
            return;
        }

        fetch('http://localhost:4000/users/me', {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        })
            .then(res => res.json())
            .then(data => {
                setUser(data);
                setLoading(false);
            })
            .catch(() => {
                localStorage.removeItem('token');
                window.location.href = '/login';
            });
    }, []);

    if (loading) {
        return <div style={styles.loading}>Cargando sistema…</div>;
    }

    if (!user) return null;

    const status = user.subscriptionStatus ?? 'trial';
    const isPremium = status === 'active';

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h1 style={styles.title}>Bienvenido, {user.name}</h1>
                <p style={styles.email}>{user.email}</p>

                <div style={styles.status}>
                    Estado:{' '}
                    <span
                        style={{
                            color: isPremium ? '#00ffcc' : '#ff4d4d',
                            fontWeight: 'bold',
                        }}
                    >
                        {status.toUpperCase()}
                    </span>
                </div>

                {!isPremium && (
                    <div style={styles.premiumBox}>
                        <p style={styles.premiumText}>
                            Has alcanzado el límite de mensajes gratuitos.
                        </p>

                        <button
                            style={styles.premiumButton}
                            onClick={() =>
                            (window.location.href =
                                'http://localhost:4000/payments/checkout')
                            }
                        >
                            Activar Premium ✨
                        </button>
                    </div>
                )}

                {isPremium && (
                    <div style={styles.okBox}>
                        <p>Acceso completo habilitado 🚀</p>
                        <button
                            style={styles.chatButton}
                            onClick={() => (window.location.href = '/chat')}
                        >
                            Ir al Chat
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

const styles: any = {
    container: {
        minHeight: '100vh',
        background: 'radial-gradient(circle at top, #1e1e2f, #0a0a15)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
    },
    card: {
        background: 'rgba(255,255,255,0.06)',
        borderRadius: 24,
        padding: 40,
        maxWidth: 420,
        width: '100%',
        color: '#fff',
        backdropFilter: 'blur(14px)',
        boxShadow: '0 0 40px rgba(138,43,226,0.35)',
        textAlign: 'center',
    },
    title: { fontSize: '1.8rem', marginBottom: 8 },
    email: { opacity: 0.7, marginBottom: 20 },
    status: { marginBottom: 30 },
    premiumBox: {
        padding: 20,
        borderRadius: 16,
        background: 'rgba(255,0,0,0.08)',
    },
    premiumText: { marginBottom: 15 },
    premiumButton: {
        padding: '12px 26px',
        borderRadius: 30,
        border: 'none',
        background: 'linear-gradient(90deg,#8a2be2,#00c6ff)',
        color: '#fff',
        cursor: 'pointer',
    },
    okBox: {
        padding: 20,
        borderRadius: 16,
        background: 'rgba(0,255,204,0.1)',
    },
    chatButton: {
        marginTop: 10,
        padding: '10px 24px',
        borderRadius: 30,
        border: 'none',
        background: 'linear-gradient(90deg,#00ffcc,#00c6ff)',
        fontWeight: 'bold',
        cursor: 'pointer',
    },
    loading: {
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#0a0a15',
        color: '#fff',
    },
};
