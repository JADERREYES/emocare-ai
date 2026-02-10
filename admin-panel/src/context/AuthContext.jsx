// src/context/AuthContext.jsx
import React, { createContext, useState, useContext, useEffect } from "react"
import axios from "axios"
import { jwtDecode } from "jwt-decode"

const API_URL = "http://localhost:3001"

const AuthContext = createContext()

export const useAuth = () => useContext(AuthContext)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem("emocare_admin_token"))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`
      try {
        const decoded = jwtDecode(token)
        setUser(decoded)
      } catch (error) {
        console.error("Error decoding token:", error)
        localStorage.removeItem("emocare_admin_token")
        setToken(null)
      }
    }
    setLoading(false)
  }, [token])

  const login = async (email, password) => {
    try {
      // Para desarrollo, usar login simple
      const response = await axios.post(`${API_URL}/auth/login`, {
        email,
        name: "Administrador",
        gender: "otro"
      })

      const { token: newToken, user: userData } = response.data
      
      localStorage.setItem("emocare_admin_token", newToken)
      axios.defaults.headers.common["Authorization"] = `Bearer ${newToken}`
      setToken(newToken)
      setUser(userData)
      
      return { success: true }
    } catch (error) {
      console.error("Login error:", error)
      return { 
        success: false, 
        error: error.response?.data?.error || "Error de conexión" 
      }
    }
  }

  const logout = () => {
    localStorage.removeItem("emocare_admin_token")
    setToken(null)
    setUser(null)
    delete axios.defaults.headers.common["Authorization"]
  }

  const value = {
    user,
    token,
    login,
    logout,
    loading,
    isAuthenticated: !!token
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
