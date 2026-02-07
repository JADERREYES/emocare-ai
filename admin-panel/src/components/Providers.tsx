'use client';

type User = {
    _id: string;
    name: string;
    email: string;
    subscriptionStatus: string;
};

export default function UsersTable({
    users = [],
    onToggleBan,
}: {
    users?: User[];
    onToggleBan: (id: string) => void;
}) {
    if (!Array.isArray(users)) {
        return <p style={{ opacity: 0.6 }}>Cargando usuarios…</p>;
    }

    return (
        <div className="users-box">
            <h2 className="glow">Usuarios Sincronizados</h2>

            {users.length === 0 && (
                <p style={{ opacity: 0.6 }}>No hay usuarios sincronizados</p>
            )}

            {users.map(u => (
                <div className="user-row" key={u._id}>
                    <div>{u.name}</div>
                    <div>{u.email}</div>
                    <div>{u.subscriptionStatus}</div>

                    <button
                        onClick={() => onToggleBan(u._id)}
                        style={{
                            padding: '8px 16px',
                            borderRadius: 20,
                            border: 'none',
                            cursor: 'pointer',
                            background:
                                u.subscriptionStatus === 'banned'
                                    ? '#00ff99'
                                    : '#ff0055',
                            color: '#000',
                            fontWeight: 'bold',
                        }}
                    >
                        {u.subscriptionStatus === 'banned' ? 'ACTIVAR' : 'BLOQUEAR'}
                    </button>
                </div>
            ))}
        </div>
    );
}
