import React from "react";
import { Box, Typography, Paper } from "@mui/material";

const UsersPage = () => {
    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" sx={{ color: "#f8fafc", mb: 4, fontFamily: "'Courier New', monospace" }}>
                👥 GESTIÓN DE USUARIOS
            </Typography>
            
            <Paper sx={{ 
                p: 3, 
                background: "rgba(30, 41, 59, 0.5)",
                border: "1px solid rgba(148, 163, 184, 0.1)",
            }}>
                <Typography sx={{ color: "#94a3b8", fontFamily: "'Courier New', monospace" }}>
                    Sistema de gestión de usuarios - En construcción
                </Typography>
            </Paper>
        </Box>
    );
};

export default UsersPage;
