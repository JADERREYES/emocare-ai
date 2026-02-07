export default function PremiumPage() {
    return (
        <div style={{ padding: 40, textAlign: 'center' }}>
            <h1>🚀 Hazte Premium</h1>
            <p>Activa el acceso completo al chat emocional</p>

            <button
                onClick={() =>
                (window.location.href =
                    'http://localhost:4000/payments/checkout')
                }
            >
                Activar Premium
            </button>
        </div>
    );
}
