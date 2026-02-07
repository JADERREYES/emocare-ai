'use client';

import { useState } from 'react';

type Message = {
    role: 'user' | 'assistant';
    text: string;
    emotion?: string;
};

export default function ChatPage() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');

    const sendMessage = async () => {
        if (!input.trim()) return;

        const token = localStorage.getItem('token');

        const userMsg: Message = { role: 'user', text: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');

        const res = await fetch('http://localhost:4000/chat/send', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ message: input }),
        });

        const data = await res.json();

        setMessages(prev => [
            ...prev,
            {
                role: 'assistant',
                text: data.reply || 'Estoy aquí contigo.',
                emotion: data.emotion,
            },
        ]);
    };

    return (
        <div style={styles.container}>
            {/* 🔮 NÚCLEO */}
            <div style={{ ...styles.orb, ...orbStyle(messages.at(-1)?.emotion) }} />

            {/* 💬 MENSAJES */}
            <div style={styles.chatBox}>
                {messages.map((m, i) => (
                    <div
                        key={i}
                        style={{
                            ...styles.message,
                            alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                            background:
                                m.role === 'user'
                                    ? 'linear-gradient(90deg,#8a2be2,#00c6ff)'
                                    : 'rgba(255,255,255,0.1)',
                        }}
                    >
                        {m.text}
                    </div>
                ))}
            </div>

            {/* ⌨️ INPUT */}
            <div style={styles.inputBox}>
                <input
                    style={styles.input}
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    placeholder="Escribe lo que sientes…"
                />
                <button style={styles.button} onClick={sendMessage}>
                    Enviar
                </button>
            </div>
        </div>
    );
}

/* =========================
   🎨 ANIMACIÓN DEL NÚCLEO
========================= */

const orbStyle = (emotion?: string) => {
    switch (emotion) {
        case 'sad':
            return { boxShadow: '0 0 60px #4facfe' };
        case 'joy':
            return { boxShadow: '0 0 60px #00ff99' };
        case 'anxious':
            return { boxShadow: '0 0 60px #ffb347' };
        case 'crisis':
            return {
                boxShadow: '0 0 90px red',
                animation: 'pulseFast 1s infinite',
            };
        default:
            return { boxShadow: '0 0 50px #8a2be2' };
    }
};

/* =========================
   🎨 ESTILOS
========================= */

const styles: any = {
    container: {
        minHeight: '100vh',
        background: 'radial-gradient(circle at top, #1e1e2f, #0a0a15)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: 20,
        color: '#fff',
    },
    orb: {
        width: 160,
        height: 160,
        borderRadius: '50%',
        background: 'rgba(138,43,226,0.4)',
        marginBottom: 20,
        animation: 'pulse 3s infinite',
    },
    chatBox: {
        flex: 1,
        width: '100%',
        maxWidth: 600,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        overflowY: 'auto',
        marginBottom: 15,
    },
    message: {
        padding: 12,
        borderRadius: 16,
        maxWidth: '80%',
    },
    inputBox: {
        display: 'flex',
        gap: 10,
        width: '100%',
        maxWidth: 600,
    },
    input: {
        flex: 1,
        padding: 12,
        borderRadius: 20,
        border: 'none',
    },
    button: {
        padding: '12px 20px',
        borderRadius: 20,
        border: 'none',
        background: 'linear-gradient(90deg,#8a2be2,#00c6ff)',
        color: '#fff',
        cursor: 'pointer',
    },
};
