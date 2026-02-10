import React from "react";
import { Box, Typography, Paper, TextField, IconButton } from "@mui/material";
import SendIcon from "@mui/icons-material/Send";

const ChatPage = () => {
    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" sx={{ color: "#f8fafc", mb: 4, fontFamily: "'Courier New', monospace" }}>
                💬 CHAT CON IA
            </Typography>
            
            <Paper sx={{ 
                p: 3, 
                background: "rgba(30, 41, 59, 0.5)",
                border: "1px solid rgba(148, 163, 184, 0.1)",
                height: "70vh",
                display: "flex",
                flexDirection: "column",
            }}>
                <Box sx={{ flex: 1, mb: 2 }}>
                    <Typography sx={{ color: "#94a3b8", fontFamily: "'Courier New', monospace" }}>
                        Sistema de chat emocional con IA - En construcción
                    </Typography>
                </Box>
                
                <Box sx={{ display: "flex", gap: 1 }}>
                    <TextField
                        fullWidth
                        placeholder="Escribe tu mensaje..."
                        sx={{
                            "& .MuiInputBase-root": {
                                color: "#f8fafc",
                                background: "rgba(15, 23, 42, 0.5)",
                                fontFamily: "'Courier New', monospace",
                            }
                        }}
                    />
                    <IconButton sx={{ background: "#0ea5e9", color: "white" }}>
                        <SendIcon />
                    </IconButton>
                </Box>
            </Paper>
        </Box>
    );
};

export default ChatPage;
