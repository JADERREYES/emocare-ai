import React from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Sidebar.css";
import LogoutIcon from "@mui/icons-material/Logout";

const Sidebar = ({ onLogout }) => {
  const theme = {
    primary: "#0ea5e9",
    secondary: "#8b5cf6",
    accent: "#ec4899",
    background: "#0f172a",
    surface: "#1e293b",
    text: "#f8fafc",
    muted: "#94a3b8"
  };

  const navigate = useNavigate();

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
      navigate("/login");
    }
  };

  return (
    <div className="sidebar" style={{ background: theme.background }}>
      <div className="sidebar-header">
        <div className="logo">
          <div className="logo-icon" style={{ color: theme.primary }}>🧠</div>
          <div className="logo-text">
            <div className="logo-title">EmoCare AI</div>
            <div className="logo-subtitle">TORRE DE CONTROL</div>
          </div>
        </div>
        <div className="connection-status">
          <div className="status-dot" style={{ background: "#10b981" }}></div>
          <span>CONNECTED</span>
        </div>
      </div>

      <div className="nav-section">
        <div className="nav-title">📊 DASHBOARD</div>
        <Link to="/dashboard" className="nav-item" style={{ textDecoration: "none", color: "inherit" }}>
          <span className="nav-icon">📈</span>
          <span>Dashboard</span>
          <span className="nav-status" style={{ background: theme.primary }}></span>
        </Link>
      </div>

            <div className="nav-section">
        <div className="nav-title">SISTEMA NEURAL</div>
        <Link to="/users" className="nav-item" style={{ textDecoration: "none", color: "inherit" }}>
          <span className="nav-icon">👥</span>
          <span>Usuarios Vivos</span>
        </Link>
        <Link to="/chat" className="nav-item" style={{ textDecoration: "none", color: "inherit" }}>
          <span className="nav-icon">💬</span>
          <span>Chat con IA</span>
        </Link>
        <Link to="/users" className="nav-item" style={{ textDecoration: "none", color: "inherit" }}>
          <span className="nav-icon">👥</span>
          <span>Usuarios Vivos</span>
        </Link>
        
        <Link to="/chat" className="nav-item" style={{ textDecoration: "none", color: "inherit" }}>
          <span className="nav-icon">💬</span>
          <span>Chat con IA</span>
        </Link>
        
        <div className="nav-item">
          <span className="nav-icon">📚</span>
          <span>Base de Conocimiento</span>
        </div>
        
        <div className="nav-item">
          <span className="nav-icon">🚨</span>
          <span>Alertas Crisis</span>
        </div>
      </div>

      <div className="nav-section">
        <div className="nav-title">OPERACIONES</div>
        
        <div className="nav-item">
          <span className="nav-icon">💰</span>
          <span>Finanzas</span>
        </div>
        
        <div className="nav-item">
          <span className="nav-icon">⚙️</span>
          <span>Sistema</span>
        </div>
      </div>

      <div className="sidebar-footer">
        <div className="system-status">
          <div className="status-item">
            <div className="status-label">Backend:</div>
            <div className="status-value online">ONLINE</div>
          </div>
          <div className="status-item">
            <div className="status-label">IA:</div>
            <div className="status-value active">ACTIVE</div>
          </div>
          <div className="status-item">
            <div className="status-label">DB:</div>
            <div className="status-value">92%</div>
          </div>
        </div>
        
        <button 
          onClick={handleLogout}
          style={{
            background: "rgba(239, 68, 68, 0.2)",
            border: "1px solid rgba(239, 68, 68, 0.3)",
            color: "#ef4444",
            padding: "10px",
            borderRadius: "8px",
            width: "100%",
            marginTop: "15px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            fontFamily: "'Courier New', monospace",
            fontSize: "14px"
          }}
        >
          <LogoutIcon sx={{ fontSize: 16 }} />
          Cerrar Sesión
        </button>
      </div>
    </div>
  );
};

export default Sidebar;

