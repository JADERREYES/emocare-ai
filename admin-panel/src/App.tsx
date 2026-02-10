import React, { useState, useEffect } from 'react';
import Nucleus from './components/Nucleus';
import './styles/globals.css';

function App() {
  const [backendStatus, setBackendStatus] = useState({ online: false, message: 'Conectando...' });
  const [nucleusState, setNucleusState] = useState('stable');
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [connectionError, setConnectionError] = useState(null);

  // Conectar con backend
  useEffect(() => {
    const connectToBackend = async () => {
      try {
        // Probar conexión al backend
        const response = await fetch('http://localhost:3001/health');
        if (response.ok) {
          const data = await response.json();
          setBackendStatus({
            online: true,
            message: 'Conectado al núcleo operativo',
            services: data.services
          });
          setConnectionError(null);
        }
      } catch (error) {
        setBackendStatus({
          online: false,
          message: 'Error de conexión con el núcleo'
        });
        setConnectionError(error.message);
      } finally {
        setLoading(false);
      }
    };

    connectToBackend();

    // Simular cambios de estado del núcleo
    const interval = setInterval(() => {
      const states = ['stable', 'alert', 'critical', 'learning'];
      const randomState = states[Math.floor(Math.random() * states.length)];
      setNucleusState(randomState);

      // Actualizar métricas simuladas
      setMetrics({
        activeUsers: Math.floor(Math.random() * 150) + 50,
        wellnessScore: Math.floor(Math.random() * 40) + 60,
        messagesToday: Math.floor(Math.random() * 1000) + 200,
        criticalAlerts: Math.floor(Math.random() * 5),
        responseTime: Math.floor(Math.random() * 200) + 50,
        uptime: '99.9%'
      });
    }, 5000); // Cambiar cada 5 segundos

    return () => clearInterval(interval);
  }, []);

  const handleNucleusInteraction = (action) => {
    console.log('Interacción con núcleo:', action);
    // Aquí irían las llamadas al backend real
alert("Acción enviada al núcleo");  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Inicializando núcleo viviente...</p>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="header-left">
          <h1 className="app-title">
            <span className="title-icon">🧠</span>
            EmoCare AI Admin
          </h1>
          <p className="app-subtitle">
            Núcleo Viviente • Inteligencia Operativa
          </p>
        </div>

        <div className="status-badge"></>
          <div className="status-indicator"></div>
          <span className="status-text">
            {backendStatus.online ? '🟢 CONECTADO' : '🔴 DESCONECTADO'}
          </span>
          <span className="status-message">{backendStatus.message}</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="app-main">
        {/* Left Panel - Núcleo Viviente */}
        <section className="nucleus-section">
          <div className="section-header">
            <h2>
              <span className="section-icon">⚡</span>
              Núcleo Viviente
            </h2>
            <div className="section-subtitle">
              Estado operativo en tiempo real
            </div>
          </div>

          <div className="nucleus-container">
            <Nucleus 
              state={nucleusState} 
              size={220}
              interactive={true}
            />
          </div>

          {/* Controls */}
          <div className="nucleus-controls">
            <button 
              className="control-btn primary"
              onClick={() => handleNucleusInteraction('analyze')}
            >
              <span className="btn-icon">🔍</span>
              Analizar Patrones
            </button>
            <button 
              className="control-btn secondary"
              onClick={() => handleNucleusInteraction('learn')}
            >
              <span className="btn-icon">🧠</span>
              Modo Aprendizaje
            </button>
            <button 
              className="control-btn warning"
              onClick={() => handleNucleusInteraction('stabilize')}
            >
              <span className="btn-icon">⚖️</span>
              Estabilizar
            </button>
          </div>

          {/* Status Info */}
          <div className="status-info">
            <div className="info-item">
              <span className="info-label">Estado actual:</span>
              <span className="info-value">
                {nucleusState.toUpperCase()}
              </span>
            </div>
            <div className="info-item">
              <span className="info-label">Última actualización:</span>
              <span className="info-value">
                {new Date().toLocaleTimeString()}
              </span>
            </div>
          </div>
        </section>

        {/* Right Panel - Dashboard */}
        <section className="dashboard-section">
          {/* Metrics Grid */}
          <div className="metrics-grid">
            <div className="metric-card">
              <div className="metric-icon">👥</div>
              <div className="metric-content">
                <div className="metric-label">Usuarios Activos</div>
                <div className="metric-value">
                  {metrics ? metrics.activeUsers : '--'}
                </div>
              </div>
            </div>

            <div className="metric-card">
              <div className="metric-icon">📊</div>
               width: '100px',
              height: '100px',                <div className="metric-value">
                  {metrics ? \\/100\ : '--'}
                </div>
              </div>
            </div>

            <div className="metric-card">
              <div className="metric-icon">💬</div>
              <div className="metric-content">
                <div className="metric-label">Mensajes Hoy</div>
                <div className="metric-value">
                  {metrics ? metrics.messagesToday : '--'}
                </div>
              </div>
            </div>

            <div className="metric-card">
              <div className="metric-icon">🚨</div>
              <div className="metric-content">
                <div className="metric-label">Alertas Críticas</div>
                <div className="metric-value critical">
                  {metrics ? metrics.criticalAlerts : '0'}
                </div>
              </div>
            </div>
          </div>

          {/* System Info */}
          <div className="system-info">
            <h3>📈 Estado del Sistema</h3>
            {backendStatus.online ? (
              <div className="system-details">
                <div className="detail-item">
                  <span>Backend:</span>
                  <span className="detail-value online">Operativo</span>
                </div>
                <div className="detail-item">
                  <span>Base de datos:</span>
                  <span className="detail-value online">Conectada</span>
                </div>
                <div className="detail-item">
                  <span>Servicio IA:</span>
                  <span className="detail-value online">Disponible</span>
                </div>
                <div className="detail-item">
                  <span>Tiempo respuesta:</span>
                  <span className="detail-value">
                    {metrics ? \\ms\ : '--'}
                  </span>
                </div>
              </div>
            ) : (
              <div className="error-message">
                <div className="error-icon">⚠️</div>
                <div className="error-content">
                  <h4>Error de conexión</h4>
                  <p>No se pudo conectar con el núcleo operativo.</p>
                  {connectionError && (
                    <p className="error-detail">{connectionError}</p>
                  )}
                  <button 
                    className="retry-btn"
                    onClick={() => window.location.reload()}
                  >
                    Reintentar conexión
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="quick-actions">
            <h3>⚡ Acciones Rápidas</h3>
            <div className="actions-grid">
              <button className="action-btn">
                <span className="action-icon">📋</span>
                Generar Reporte
              </button>
              <button className="action-btn">
                <span className="action-icon">🔔</span>
                Notificar Usuarios
              </button>
              <button className="action-btn">
                <span className="action-icon">🔄</span>
                Actualizar IA
              </button>
              <button className="action-btn">
                <span className="action-icon">📊</span>
                Ver Analytics
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <div className="footer-content">
          <span className="footer-text">
            EmoCare AI • Núcleo Viviente v1.0.0
          </span>
          <span className="footer-status">
            {backendStatus.online ? (
              <>
                <span className="pulse-dot"></span>
                Sistema operativo
              </>
            ) : 'Sistema offline'}
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
