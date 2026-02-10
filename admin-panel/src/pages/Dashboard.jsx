// src/pages/Dashboard.jsx
import React, { useState, useEffect } from "react"
import {
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  LinearProgress,
  Button,
  IconButton,
  Chip,
  Divider,
} from "@mui/material"
import {
  People,
  ChatBubble,
  TrendingUp,
  Psychology,
  Refresh,
  CheckCircle,
  Error,
  Warning,
  ArrowUpward,
  ArrowDownward,
} from "@mui/icons-material"
import { adminAPI } from "../services/api"

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [recentChats, setRecentChats] = useState([])
  const [systemHealth, setSystemHealth] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchDashboardData = async () => {
    setLoading(true)
    try {
      const [statsData, chatsData, healthData] = await Promise.all([
        adminAPI.getDashboardStats(),
        adminAPI.getRecentChats(5),
        adminAPI.getSystemHealth(),
      ])

      setStats(statsData.stats)
      setRecentChats(chatsData.chats || [])
      setSystemHealth(healthData)
    } catch (error) {
      console.error("Error fetching dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const StatCard = ({ title, value, icon, color, change }) => (
    <Card sx={{ 
      height: "100%",
      background: `linear-gradient(135deg, ${color}20, ${color}05)`,
      border: `1px solid ${color}40`,
      borderRadius: "12px",
      transition: "all 0.3s ease",
      "&:hover": {
        transform: "translateY(-4px)",
        boxShadow: `0 8px 30px ${color}30`,
      },
    }}>
      <CardContent>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <Box>
            <Typography variant="h3" sx={{ fontWeight: 700, color: color, mb: 1 }}>
              {value}
            </Typography>
            <Typography variant="body2" sx={{ color: "#8888cc" }}>
              {title}
            </Typography>
          </Box>
          <Box sx={{
            p: 1.5,
            borderRadius: "10px",
            background: `${color}20`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}>
            {icon}
          </Box>
        </Box>
        {change && (
          <Box sx={{ mt: 2, display: "flex", alignItems: "center" }}>
            {change > 0 ? (
              <ArrowUpward sx={{ color: "#00ff99", fontSize: 16, mr: 0.5 }} />
            ) : (
              <ArrowDownward sx={{ color: "#ff3333", fontSize: 16, mr: 0.5 }} />
            )}
            <Typography variant="caption" sx={{ 
              color: change > 0 ? "#00ff99" : "#ff3333",
              fontWeight: 600
            }}>
              {Math.abs(change)}% vs ayer
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  )

  const EmotionChip = ({ emotion }) => {
    const colors = {
      feliz: { bg: "#00ff9920", text: "#00ff99", icon: "😊" },
      triste: { bg: "#0099ff20", text: "#0099ff", icon: "😢" },
      ansioso: { bg: "#ff00ff20", text: "#ff00ff", icon: "😰" },
      enojado: { bg: "#ff333320", text: "#ff3333", icon: "😠" },
      calmado: { bg: "#00ccff20", text: "#00ccff", icon: "😌" },
      neutral: { bg: "#8888cc20", text: "#8888cc", icon: "😐" },
    }

    const config = colors[emotion] || colors.neutral

    return (
      <Chip
        label={`${config.icon} ${emotion}`}
        size="small"
        sx={{
          background: config.bg,
          color: config.text,
          border: `1px solid ${config.text}40`,
          fontWeight: 500,
          textTransform: "capitalize",
        }}
      />
    )
  }

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "50vh" }}>
        <Box sx={{ textAlign: "center" }}>
          <LinearProgress 
            sx={{ 
              width: "200px",
              height: "8px",
              borderRadius: "4px",
              background: "rgba(0, 212, 255, 0.1)",
              mb: 2,
              "& .MuiLinearProgress-bar": {
                background: "linear-gradient(90deg, #00d4ff, #ff00ff)",
              },
            }}
          />
          <Typography variant="body2" sx={{ color: "#8888cc" }}>
            Cargando dashboard neural...
          </Typography>
        </Box>
      </Box>
    )
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 4 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
            Panel de Control Neural
          </Typography>
          <Typography variant="body2" sx={{ color: "#8888cc" }}>
            Monitoreo en tiempo real del ecosistema emocional
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Refresh />}
          onClick={fetchDashboardData}
          sx={{
            background: "linear-gradient(90deg, #00d4ff, #0099ff)",
            borderRadius: "8px",
            textTransform: "none",
            fontWeight: 600,
            "&:hover": {
              background: "linear-gradient(90deg, #0099ff, #00d4ff)",
            },
          }}
        >
          Actualizar Datos
        </Button>
      </Box>

      {/* System Status */}
      {systemHealth && (
        <Paper sx={{ 
          p: 2, 
          mb: 4,
          background: systemHealth.status === "ok" 
            ? "linear-gradient(90deg, #00ff9920, #00ff9905)" 
            : "linear-gradient(90deg, #ff333320, #ff333305)",
          border: systemHealth.status === "ok" 
            ? "1px solid #00ff9940" 
            : "1px solid #ff333340",
          borderRadius: "12px",
        }}>
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Box sx={{ display: "flex", alignItems: "center" }}>
              {systemHealth.status === "ok" ? (
                <CheckCircle sx={{ color: "#00ff99", mr: 2, fontSize: 32 }} />
              ) : (
                <Error sx={{ color: "#ff3333", mr: 2, fontSize: 32 }} />
              )}
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {systemHealth.service}
                </Typography>
                <Typography variant="body2" sx={{ color: "#8888cc" }}>
                  Estado: {systemHealth.status === "ok" ? "Operacional" : "Crítico"}
                  {systemHealth.openai && ` • OpenAI: ${systemHealth.openai}`}
                </Typography>
              </Box>
            </Box>
            <Typography variant="caption" sx={{ color: "#666699" }}>
              {new Date(systemHealth.timestamp).toLocaleTimeString()}
            </Typography>
          </Box>
        </Paper>
      )}

      {/* Stats Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Usuarios Totales"
            value={stats?.totalUsers || 0}
            icon={<People sx={{ color: "#00d4ff", fontSize: 24 }} />}
            color="#00d4ff"
            change={4.2}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Mensajes Hoy"
            value={stats?.todayMessages || 0}
            icon={<ChatBubble sx={{ color: "#ff00ff", fontSize: 24 }} />}
            color="#ff00ff"
            change={12.5}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Usuarios Activos"
            value={stats?.activeUsers || 0}
            icon={<TrendingUp sx={{ color: "#00ff99", fontSize: 24 }} />}
            color="#00ff99"
            change={8.7}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Avg. Mensajes/User"
            value={stats?.averageMessagesPerUser || 0}
            icon={<Psychology sx={{ color: "#ffcc00", fontSize: 24 }} />}
            color="#ffcc00"
            change={-2.1}
          />
        </Grid>
      </Grid>

      {/* Recent Chats */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, borderRadius: "12px", height: "100%" }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
              Conversaciones Recientes
            </Typography>
            {recentChats.length > 0 ? (
              <Box>
                {recentChats.map((chat, index) => (
                  <React.Fragment key={chat.id}>
                    <Box sx={{ 
                      display: "flex", 
                      justifyContent: "space-between", 
                      alignItems: "center",
                      py: 2,
                      "&:hover": {
                        background: "rgba(0, 212, 255, 0.05)",
                        borderRadius: "8px",
                        px: 2,
                      },
                    }}>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="body1" sx={{ fontWeight: 500, mb: 0.5 }}>
                          {chat.message?.substring(0, 60)}...
                        </Typography>
                        <Typography variant="caption" sx={{ color: "#8888cc" }}>
                          ID: {chat.userId}
                        </Typography>
                      </Box>
                      <Box sx={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
                        <EmotionChip emotion={chat.emotion} />
                        <Typography variant="caption" sx={{ color: "#666699", mt: 1 }}>
                          {new Date(chat.timestamp).toLocaleTimeString([], { 
                            hour: "2-digit", 
                            minute: "2-digit" 
                          })}
                        </Typography>
                      </Box>
                    </Box>
                    {index < recentChats.length - 1 && <Divider sx={{ borderColor: "rgba(0, 212, 255, 0.1)" }} />}
                  </React.Fragment>
                ))}
              </Box>
            ) : (
              <Box sx={{ textAlign: "center", py: 6 }}>
                <ChatBubble sx={{ fontSize: 48, color: "#8888cc", mb: 2, opacity: 0.5 }} />
                <Typography variant="body1" sx={{ color: "#8888cc", mb: 1 }}>
                  No hay conversaciones recientes
                </Typography>
                <Typography variant="caption" sx={{ color: "#666699" }}>
                  Los chats aparecerán aquí cuando los usuarios interactúen
                </Typography>
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Quick Stats */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, borderRadius: "12px", height: "100%" }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
              Estado Rápido
            </Typography>
            
            <Box sx={{ mb: 3 }}>
              <Typography variant="body2" sx={{ color: "#8888cc", mb: 1 }}>
                Mensajes Totales
              </Typography>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <Typography variant="h4" sx={{ fontWeight: 700, color: "#00d4ff" }}>
                  {stats?.totalMessages || 0}
                </Typography>
                <Chip 
                  label="+12.5%" 
                  size="small" 
                  sx={{ 
                    background: "#00ff9920", 
                    color: "#00ff99",
                    fontWeight: 600,
                  }}
                />
              </Box>
            </Box>

            <Box sx={{ mb: 3 }}>
              <Typography variant="body2" sx={{ color: "#8888cc", mb: 1 }}>
                Conversaciones Activas
              </Typography>
              <Box sx={{ display: "flex", alignItems: "center" }}>
                <Box sx={{ flex: 1, mr: 2 }}>
                  <LinearProgress 
                    variant="determinate" 
                    value={75}
                    sx={{
                      height: "8px",
                      borderRadius: "4px",
                      background: "rgba(0, 212, 255, 0.1)",
                      "& .MuiLinearProgress-bar": {
                        background: "linear-gradient(90deg, #00d4ff, #ff00ff)",
                        borderRadius: "4px",
                      },
                    }}
                  />
                </Box>
                <Typography variant="body1" sx={{ fontWeight: 600, color: "#00d4ff" }}>
                  75%
                </Typography>
              </Box>
            </Box>

            <Box>
              <Typography variant="body2" sx={{ color: "#8888cc", mb: 2 }}>
                Distribución Emocional
              </Typography>
              <Box sx={{ "& > *": { mb: 1 } }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Typography variant="caption">😊 Feliz</Typography>
                  <Typography variant="caption" sx={{ fontWeight: 600, color: "#00ff99" }}>45%</Typography>
                </Box>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Typography variant="caption">😢 Triste</Typography>
                  <Typography variant="caption" sx={{ fontWeight: 600, color: "#0099ff" }}>25%</Typography>
                </Box>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Typography variant="caption">😰 Ansioso</Typography>
                  <Typography variant="caption" sx={{ fontWeight: 600, color: "#ff00ff" }}>20%</Typography>
                </Box>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Typography variant="caption">😌 Calmado</Typography>
                  <Typography variant="caption" sx={{ fontWeight: 600, color: "#00ccff" }}>10%</Typography>
                </Box>
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  )
}
