import React from "react";
import { Box, Typography, Grid, Card, CardContent } from "@mui/material";
import {
    People as PeopleIcon,
    OnlinePrediction as OnlineIcon,
    Warning as WarningIcon,
    AttachMoney as MoneyIcon,
    Speed as SpeedIcon,
    SentimentSatisfied as SatisfactionIcon,
} from "@mui/icons-material";

const DashboardPage = ({ metrics }) => {
    const stats = [
        { title: "Usuarios Totales", value: metrics.users, icon: <PeopleIcon />, color: "#0ea5e9" },
        { title: "En Línea", value: metrics.online, icon: <OnlineIcon />, color: "#10b981" },
        { title: "Alertas Crisis", value: metrics.crisis, icon: <WarningIcon />, color: "#ef4444" },
        { title: "Ingresos Mensuales", value: `$${metrics.revenue.toLocaleString()}`, icon: <MoneyIcon />, color: "#8b5cf6" },
        { title: "Tiempo Respuesta", value: `${metrics.responseTime}ms`, icon: <SpeedIcon />, color: "#f59e0b" },
        { title: "Satisfacción", value: `${metrics.satisfaction}%`, icon: <SatisfactionIcon />, color: "#ec4899" },
    ];

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" sx={{ color: "#f8fafc", mb: 4, fontFamily: "'Courier New', monospace" }}>
                📊 DASHBOARD PRINCIPAL
            </Typography>
            
            <Grid container spacing={3}>
                {stats.map((stat, index) => (
                    <Grid item xs={12} sm={6} md={4} key={index}>
                        <Card sx={{ 
                            background: "linear-gradient(145deg, #1e293b 0%, #0f172a 100%)",
                            border: "1px solid rgba(148, 163, 184, 0.1)",
                        }}>
                            <CardContent>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
                                    <Box sx={{ color: stat.color, fontSize: "30px" }}>
                                        {stat.icon}
                                    </Box>
                                    <Typography variant="h4" sx={{ color: "#f8fafc", fontFamily: "'Courier New', monospace" }}>
                                        {stat.value}
                                    </Typography>
                                </Box>
                                <Typography variant="body1" sx={{ color: "#94a3b8", fontFamily: "'Courier New', monospace" }}>
                                    {stat.title}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                ))}
            </Grid>
            
            <Box sx={{ mt: 4, p: 3, background: "rgba(30, 41, 59, 0.5)", borderRadius: "12px" }}>
                <Typography variant="h6" sx={{ color: "#f8fafc", mb: 2, fontFamily: "'Courier New', monospace" }}>
                    📈 Sistema funcionando correctamente
                </Typography>
                <Typography variant="body2" sx={{ color: "#94a3b8", fontFamily: "'Courier New', monospace" }}>
                    EmoCare AI está monitoreando el bienestar emocional en tiempo real.
                </Typography>
            </Box>
        </Box>
    );
};

export default DashboardPage;
