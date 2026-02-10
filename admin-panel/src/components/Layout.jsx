import React from "react";
import { Outlet } from "react-router-dom";
import { Box } from "@mui/material";

const Layout = ({ metrics, emotion, onLogout }) => {
    return (
        <Box sx={{ 
            display: "flex", 
            minHeight: "100vh",
            background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)",
            color: "#f8fafc",
            fontFamily: "'Courier New', monospace",
        }}>
            {/* Sidebar */}
            <Box sx={{
                width: 250,
                background: "rgba(30, 41, 59, 0.8)",
                borderRight: "1px solid rgba(148, 163, 184, 0.1)",
                p: 3,
            }}>
                <Box sx={{ mb: 4 }}>
                    <Box sx={{ fontSize: "24px", fontWeight: "bold", color: "#0ea5e9" }}>🧠 EmoCare AI</Box>
                    <Box sx={{ fontSize: "12px", color: "#94a3b8" }}>TORRE DE CONTROL</Box>
                </Box>
                
                <Box sx={{ mb: 3 }}>
                    <Box sx={{ color: "#64748b", fontSize: "12px", mb: 1 }}>NAVEGACIÓN</Box>
                    <Box sx={{ 
                        p: 2, 
                        background: "rgba(14, 165, 233, 0.1)", 
                        borderRadius: "8px",
                        border: "1px solid rgba(14, 165, 233, 0.2)",
                        mb: 1,
                    }}>
                        📊 Dashboard
                    </Box>
                    <Box sx={{ p: 2, borderRadius: "8px", mb: 1, "&:hover": { background: "rgba(148, 163, 184, 0.1)" } }}>
                        👥 Usuarios
                    </Box>
                    <Box sx={{ p: 2, borderRadius: "8px", mb: 1, "&:hover": { background: "rgba(148, 163, 184, 0.1)" } }}>
                        💬 Chat IA
                    </Box>
                </Box>
                
                <Box sx={{ mt: "auto" }}>
                    <Box sx={{ 
                        p: 2, 
                        background: "rgba(239, 68, 68, 0.1)", 
                        borderRadius: "8px",
                        textAlign: "center",
                        cursor: "pointer",
                        "&:hover": { background: "rgba(239, 68, 68, 0.2)" },
                        onClick: onLogout
                    }}>
                        🔒 Cerrar Sesión
                    </Box>
                </Box>
            </Box>
            
            {/* Contenido principal */}
            <Box sx={{ flex: 1 }}>
                {/* Header */}
                <Box sx={{
                    p: 3,
                    background: "rgba(30, 41, 59, 0.8)",
                    borderBottom: "1px solid rgba(148, 163, 184, 0.1)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                }}>
                    <Box>
                        <Box sx={{ fontSize: "20px", fontWeight: "bold" }}>Panel de Control</Box>
                        <Box sx={{ fontSize: "14px", color: "#94a3b8" }}>Estado del sistema: {emotion.toUpperCase()}</Box>
                    </Box>
                    <Box sx={{ display: "flex", gap: 3 }}>
                        <Box sx={{ textAlign: "right" }}>
                            <Box sx={{ fontSize: "12px", color: "#94a3b8" }}>Usuarios activos</Box>
                            <Box sx={{ fontSize: "24px", color: "#0ea5e9", fontWeight: "bold" }}>{metrics.online}</Box>
                        </Box>
                    </Box>
                </Box>
                
                {/* Contenido de la página */}
                <Box sx={{ p: 3 }}>
                    <Outlet />
                </Box>
            </Box>
        </Box>
    );
};

export default Layout;
