'use client';

type User = {
    _id: string;
    name: string;
    email: string;
    subscriptionStatus: string;
};

export default function UsersTable({
    users,
    onToggleBan,
}: {
    users: User[];
    onToggleBan: (id: string) => void;
}) {
    return (
        <div className="users-box">
            <h2 className="glow">Usuarios Sincronizados</h2>

            {users.length === 0 && <p>Sin usuarios</p>}

            {users.map(u => (
                <div className="user-row" key={u._id}>
                    <div>{u.name}</div>
                    <div>{u.email}</div>
                    <div>{u.subscriptionStatus}</div>

                    <button
                        className={`btn ${u.subscriptionStatus === 'banned' ? 'btn-ok' : 'btn-danger'
                            }`}
                        onClick={() => onToggleBan(u._id)}
                    >
                        {u.subscriptionStatus === 'banned' ? 'ACTIVAR' : 'BLOQUEAR'}
                    </button>
                </div>
            ))}
        </div>
    );
}
