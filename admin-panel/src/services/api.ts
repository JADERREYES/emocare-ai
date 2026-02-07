const API_URL =
    process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export const api = {
    async validateToken() {
        const token = localStorage.getItem('emocare_token');
        if (!token) throw new Error('No token');

        const res = await fetch(`${API_URL}/auth/validate`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        if (!res.ok) throw new Error('Token inválido');
        return res.json();
    },
};
