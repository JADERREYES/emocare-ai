// src/services/api.js
import axios from "axios"

const API_URL = "http://localhost:3001"

// Datos simulados para desarrollo
const mockStats = {
  totalUsers: 156,
  totalMessages: 2847,
  todayMessages: 42,
  activeUsers: 23,
  averageMessagesPerUser: 18.25
}

const mockUsers = [
  { id: "1", email: "usuario1@emocare.ai", name: "Ana García", gender: "mujer", subscription: "premium", lastActivity: "2024-02-09T12:30:00Z", messageCount: 45 },
  { id: "2", email: "usuario2@emocare.ai", name: "Carlos López", gender: "hombre", subscription: "free", lastActivity: "2024-02-09T11:15:00Z", messageCount: 12 },
  { id: "3", email: "usuario3@emocare.ai", name: "María Fernández", gender: "mujer", subscription: "premium", lastActivity: "2024-02-09T10:45:00Z", messageCount: 67 },
  { id: "4", email: "usuario4@emocare.ai", name: "Juan Pérez", gender: "hombre", subscription: "free", lastActivity: "2024-02-08T16:20:00Z", messageCount: 8 },
  { id: "5", email: "usuario5@emocare.ai", name: "Laura Martínez", gender: "otro", subscription: "premium", lastActivity: "2024-02-08T14:10:00Z", messageCount: 89 },
]

const mockChats = [
  { id: "1", userId: "user_1", message: "Hoy me siento muy ansioso por el trabajo", emotion: "ansioso", timestamp: "2024-02-09T12:30:00Z" },
  { id: "2", userId: "user_2", message: "Gracias por ayudarme a sentirme mejor", emotion: "feliz", timestamp: "2024-02-09T11:15:00Z" },
  { id: "3", userId: "user_3", message: "No sé cómo manejar esta situación", emotion: "triste", timestamp: "2024-02-09T10:45:00Z" },
  { id: "4", userId: "user_4", message: "Los ejercicios de respiración me ayudaron mucho", emotion: "calmado", timestamp: "2024-02-08T16:20:00Z" },
  { id: "5", userId: "user_5", message: "Necesito hablar con alguien", emotion: "ansioso", timestamp: "2024-02-08T14:10:00Z" },
]

export const adminAPI = {
  // Dashboard Stats
  getDashboardStats: async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/stats`)
      return response.data
    } catch (error) {
      console.warn("Using mock stats for development")
      return { stats: mockStats, timestamp: new Date().toISOString() }
    }
  },

  // Users Management
  getUsers: async (page = 1, limit = 10) => {
    try {
      const response = await axios.get(`${API_URL}/admin/users?page=${page}&limit=${limit}`)
      return response.data
    } catch (error) {
      console.warn("Using mock users for development")
      const start = (page - 1) * limit
      const end = start + limit
      return { 
        users: mockUsers.slice(start, end), 
        total: mockUsers.length,
        page,
        limit
      }
    }
  },

  // Chat Management
  getRecentChats: async (limit = 5) => {
    try {
      const response = await axios.get(`${API_URL}/admin/chat/recent?limit=${limit}`)
      return response.data
    } catch (error) {
      console.warn("Using mock chats for development")
      return { chats: mockChats.slice(0, limit), total: mockChats.length }
    }
  },

  // System Health
  getSystemHealth: async () => {
    try {
      const response = await axios.get(`${API_URL}/health`)
      return response.data
    } catch (error) {
      console.error("Health check failed:", error)
      return {
        status: "error",
        service: "EmoCare AI Backend",
        error: "Cannot connect to backend",
        timestamp: new Date().toISOString()
      }
    }
  }
}
