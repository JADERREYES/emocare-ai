import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// Configuración global de axios
axios.defaults.baseURL = API_URL;
axios.defaults.headers.common['Content-Type'] = 'application/json';

export const apiService = {
  // Chat
  sendMessage: async (message, userId, context = '') => {
    try {
      const response = await axios.post('/api/chat', {
        message,
        userId,
        context
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Error al enviar mensaje');
    }
  },

  getChatHistory: async (userId, limit = 20) => {
    try {
      const response = await axios.get(`/api/chat/history?userId=${userId}&limit=${limit}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Error al obtener historial');
    }
  },

  // Ejercicios
  getExercises: async (filters = {}) => {
    try {
      const params = new URLSearchParams(filters).toString();
      const response = await axios.get(`/api/exercises?${params}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Error al obtener ejercicios');
    }
  },

  getExerciseById: async (id) => {
    try {
      const response = await axios.get(`/api/exercises/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Error al obtener ejercicio');
    }
  },

  // Usuario
  getUserProfile: async () => {
    try {
      const response = await axios.get('/api/user/profile');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Error al obtener perfil');
    }
  },

  updateUserProfile: async (userData) => {
    try {
      const response = await axios.put('/api/user/profile', userData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Error al actualizar perfil');
    }
  },

  // Suscripciones
  getSubscriptionStatus: async () => {
    try {
      const response = await axios.get('/api/user/subscription');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Error al obtener suscripción');
    }
  },

  updateSubscription: async (subscriptionData) => {
    try {
      const response = await axios.post('/api/user/subscription', subscriptionData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Error al actualizar suscripción');
    }
  },

  // Análisis emocional
  getEmotionalAnalytics: async (days = 7) => {
    try {
      const response = await axios.get(`/api/analytics/emotions?days=${days}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Error al obtener análisis');
    }
  },

  // Diario emocional
  getEmotionalJournal: async (startDate, endDate) => {
    try {
      const response = await axios.get(`/api/journal?start=${startDate}&end=${endDate}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Error al obtener diario');
    }
  },

  addJournalEntry: async (entry) => {
    try {
      const response = await axios.post('/api/journal', entry);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Error al agregar entrada');
    }
  }
};

export const setupAxiosInterceptors = (store) => {
  // Interceptor para agregar token
  axios.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem('emocare_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  // Interceptor para manejar respuestas
  axios.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        // Token expirado o inválido
        localStorage.removeItem('emocare_token');
        window.location.href = '/login';
      }
      return Promise.reject(error);
    }
  );
};
