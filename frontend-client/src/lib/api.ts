// src/lib/api.ts - Conexión con backend
const API_BASE_URL = "http://localhost:3001";

export const api = {
  async chat(message: string, userId: string) {
    const response = await fetch(`${API_BASE_URL}/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message, userId }),
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error || `Error ${response.status}`);
    }
    
    return response.json();
  },
  
  async login(email: string, name?: string, gender?: string) {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, name, gender }),
    });
    
    return response.json();
  },
  
  async getHistory(userId: string) {
    const response = await fetch(`${API_BASE_URL}/chat/history/${userId}`);
    return response.json();
  },
  
  async getStats() {
    const response = await fetch(`${API_BASE_URL}/admin/stats`);
    return response.json();
  },
  
  async healthCheck() {
    const response = await fetch(`${API_BASE_URL}/health`);
    return response.json();
  }
};
