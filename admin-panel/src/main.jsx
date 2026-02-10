import React from "react"
import ReactDOM from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import { ThemeProvider, createTheme } from "@mui/material/styles"
import CssBaseline from "@mui/material/CssBaseline"
import { AuthProvider } from "./context/AuthContext"
import App from "./App"
import "./styles/globals.css"

// Tema Cyberpunk/Neon para EmoCare Admin
const theme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#00d4ff",
      light: "#66e7ff",
      dark: "#0094cc",
    },
    secondary: {
      main: "#ff00ff",
      light: "#ff66ff",
      dark: "#cc00cc",
    },
    background: {
      default: "#0a0a1a",
      paper: "#151530",
    },
    error: {
      main: "#ff3333",
    },
    success: {
      main: "#00ff99",
    },
    warning: {
      main: "#ffcc00",
    },
  },
  typography: {
    fontFamily: '"Segoe UI", "Roboto", "Arial", sans-serif',
    h1: {
      fontSize: "2.5rem",
      fontWeight: 700,
      background: "linear-gradient(90deg, #00d4ff, #ff00ff)",
      WebkitBackgroundClip: "text",
      WebkitTextFillColor: "transparent",
    },
    h2: {
      fontSize: "2rem",
      fontWeight: 600,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: "8px",
          textTransform: "none",
          fontWeight: 600,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: "12px",
          background: "linear-gradient(145deg, #1a1a3a, #0f0f2a)",
          border: "1px solid rgba(0, 212, 255, 0.2)",
          boxShadow: "0 4px 20px rgba(0, 0, 0, 0.5)",
        },
      },
    },
  },
})

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AuthProvider>
          <App />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
)
