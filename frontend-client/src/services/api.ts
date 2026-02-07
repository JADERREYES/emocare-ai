const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export interface UserData {
    email: string;
    energy: string;
}

class ApiService {
    private token: string | null = null;

    /* ================= TOKEN ================= */

    setToken(token: string) {
        this.token = token;
        localStorage.setItem('emocare_token', token);
    }

    getToken(): string | null {
        if (!this.token) {
            this.token = localStorage.getItem('emocare_token');
        }
        return this.token;
    }

    clearToken() {
        this.token = null;
        localStorage.removeItem('emocare_token');
    }

    private getHeaders(): HeadersInit {
        const headers: HeadersInit = {
            'Content-Type': 'application/json',
        };

        const token = this.getToken();
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        return headers;
    }

    /* ================= AUTH ================= */

    async syncUser(data: UserData) {
        const res = await fetch(`${API_BASE_URL}/auth/sync`, {
            method: 'POST',
            headers: this.getHeaders(),
            body: JSON.stringify(data),
        });

        if (!res.ok) {
            throw new Error('Error al sincronizar usuario');
        }

        const result = await res.json();
        if (result.token) this.setToken(result.token);
        return result;
    }

    async validateToken() {
        const res = await fetch(`${API_BASE_URL}/auth/validate`, {
            method: 'POST',
            headers: this.getHeaders(),
        });

        if (!res.ok) throw new Error('Token inválido');
        return res.json();
    }

    async getCurrentUser() {
        const token = this.getToken();
        if (!token) throw new Error('No token');

        const payload = JSON.parse(atob(token.split('.')[1]));
        const res = await fetch(`${API_BASE_URL}/users/${payload.sub}`, {
            headers: this.getHeaders(),
        });

        if (!res.ok) throw new Error('No se pudo obtener usuario');
        return res.json();
    }

    /* ================= USER ================= */

    async updateWellnessScore(userId: string, score: number) {
        const res = await fetch(
            `${API_BASE_URL}/users/${userId}/wellness-score`,
            {
                method: 'PATCH',
                headers: this.getHeaders(),
                body: JSON.stringify({ score }),
            }
        );

        if (!res.ok) throw new Error('Error al actualizar puntaje');
        return res.json();
    }

    async incrementInteractions(userId: string) {
        const res = await fetch(
            `${API_BASE_URL}/users/${userId}/increment-interactions`,
            {
                method: 'PATCH',
                headers: this.getHeaders(),
            }
        );

        if (!res.ok) throw new Error('Error al registrar interacción');
        return res.json();
    }
}

export const api = new ApiService();
