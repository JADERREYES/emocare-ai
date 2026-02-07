'use client';

export default function StatsGrid({ stats }: { stats: any }) {
    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 24 }}>
            {[
                { label: 'Usuarios', value: stats.users },
                { label: 'Ingresos', value: `$${stats.revenue}` },
                { label: 'Alertas', value: stats.alerts },
            ].map((s, i) => (
                <div key={i} className="neo-box glow">
                    <h3>{s.label}</h3>
                    <p style={{ fontSize: '2.5rem', marginTop: 10 }}>{s.value}</p>
                </div>
            ))}
        </div>
    );
}
