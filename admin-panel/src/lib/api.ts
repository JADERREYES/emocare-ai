// src/lib/api.ts
import axios from "axios";

const baseURL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"; // ajusta puerto backend

export const api = axios.create({
    baseURL,
    timeout: 10000,
    // agrega headers por defecto si quieres
});

// simple retry básico (3 reintentos)
api.interceptors.response.use(undefined, async (error) => {
    const config = error.config;
    if (!config) return Promise.reject(error);
    config.__retryCount = config.__retryCount || 0;
    if (config.__retryCount >= 2) return Promise.reject(error);
    config.__retryCount += 1;
    await new Promise((r) => setTimeout(r, 500 * config.__retryCount));
    return api(config);
});

export default api;
