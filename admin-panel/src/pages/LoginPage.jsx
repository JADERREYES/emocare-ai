import React, { useState } from "react";
import { Box, TextField, Button, Paper, Typography, Alert, CircularProgress } from "@mui/material";
import PsychologyIcon from "@mui/icons-material/Psychology";

const LoginPage = () => {
    const [email, setEmail] = useState("admin@emocare.com");
    const [password, setPassword] = useState("admin123");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        // Simular login
        setTimeout(() => {
            if (email === "admin@emocare.com" && password === "admin123") {
                localStorage.setItem("authToken", "demo-token-123");
                localStorage.setItem("user", JSON.stringify({
                    id: 1,
                    email: "admin@emocare.com",
                    name: "Administrador",
                    role: "admin"
                }));
                window.location.href = "/dashboard";
            } else {
                setError("Credenciales incorrectas. Usa: admin@emocare.com / admin123");
                setLoading(false);
            }
        }, 1000);
    };

    return (
        <Box sx={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)",
            padding: 2,
        }}>
            <Paper sx={{
                p: 4,
                width: "100%",
                maxWidth: 400,
                background: "rgba(30, 41, 59, 0.9)",
                border: "1px solid rgba(14, 165, 233, 0.3)",
                borderRadius: "16px",
            }}>
                <Box sx={{ textAlign: "center", mb: 4 }}>
                    <PsychologyIcon sx={{ fontSize: 60, color: "#0ea5e9", mb: 2 }} />
                    <Typography variant="h4" sx={{ color: "#f8fafc", fontFamily: "'Courier New', monospace" }}>
                        EmoCare AI
                    </Typography>
                    <Typography variant="body2" sx={{ color: "#94a3b8", fontFamily: "'Courier New', monospace" }}>
                        TORRE DE CONTROL - ACCESO ADMIN
                    </Typography>
                </Box>

                {error && (
                    <Alert severity="error" sx={{ mb: 3, fontFamily: "'Courier New', monospace" }}>
                        {error}
                    </Alert>
                )}

                <form onSubmit={handleSubmit}>
                    <TextField
                        fullWidth
                        label="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        disabled={loading}
                        sx={{ mb: 3 }}
                        InputProps={{ sx: { color: "#f8fafc", fontFamily: "'Courier New', monospace" } }}
                        InputLabelProps={{ sx: { color: "#94a3b8", fontFamily: "'Courier New', monospace" } }}
                    />

                    <TextField
                        fullWidth
                        label="Contraseña"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        disabled={loading}
                        sx={{ mb: 4 }}
                        InputProps={{ sx: { color: "#f8fafc", fontFamily: "'Courier New', monospace" } }}
                        InputLabelProps={{ sx: { color: "#94a3b8", fontFamily: "'Courier New', monospace" } }}
                    />

                    <Button
                        fullWidth
                        type="submit"
                        disabled={loading}
                        sx={{
                            background: "linear-gradient(135deg, #0ea5e9 0%, #8b5cf6 100%)",
                            color: "white",
                            py: 1.5,
                            borderRadius: "8px",
                            fontFamily: "'Courier New', monospace",
                            fontWeight: "bold",
                        }}
                    >
                        {loading ? <CircularProgress size={24} /> : "ACCESO AL SISTEMA"}
                    </Button>
                </form>

                <Box sx={{ mt: 4, textAlign: "center" }}>
                    <Typography variant="caption" sx={{ color: "#64748b", fontFamily: "'Courier New', monospace" }}>
                        🔐 Credenciales demo: admin@emocare.com / admin123
                    </Typography>
                </Box>
            </Paper>
        </Box>
    );
};

export default LoginPage;
