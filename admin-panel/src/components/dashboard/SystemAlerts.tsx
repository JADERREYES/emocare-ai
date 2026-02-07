import React, { useState, useEffect } from 'react';

interface Alert {
  id: number;
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  source: string;
  timestamp: Date;
  acknowledged: boolean;
}

const getPriorityBadge = (severity: Alert['severity']) => {
  const colors = {
    low: 'bg-gray-100 text-gray-800',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-orange-100 text-orange-800',
    critical: 'bg-red-100 text-red-800',
  };
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[severity]}`}>
      {severity.toUpperCase()}
    </span>
  );
};

const getSourceIcon = (source: string) => {
  const icons: Record<string, string> = {
    system: '🖥️',
    user: '👤',
    chat: '💬',
    analytics: '📊',
    payment: '💰',
  };
  return icons[source] || '🔔';
};

export default function SystemAlerts() {
  const [alerts, setAlerts] = useState<Alert[]>([
    {
      id: 1,
      type: 'performance',
      severity: 'medium',
      message: 'Tiempo de respuesta elevado en API de chat',
      source: 'system',
      timestamp: new Date(Date.now() - 1000 * 60 * 30),
      acknowledged: false,
    },
    {
      id: 2,
      type: 'user',
      severity: 'high',
      message: 'Usuario reportó contenido inapropiado',
      source: 'user',
      timestamp: new Date(Date.now() - 1000 * 60 * 60),
      acknowledged: false,
    },
    {
      id: 3,
      type: 'emergency',
      severity: 'critical',
      message: 'Detección de crisis emocional en chat',
      source: 'chat',
      timestamp: new Date(Date.now() - 1000 * 60 * 15),
      acknowledged: true,
    },
  ]);

  const [filter, setFilter] = useState<'all' | 'unacknowledged'>('all');
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      if (Math.random() > 0.7) {
        const newAlert: Alert = {
          id: Date.now(),
          type: ['performance', 'user', 'emergency', 'system'][Math.floor(Math.random() * 4)],
          severity: ['low', 'medium', 'high', 'critical'][Math.floor(Math.random() * 4)] as Alert['severity'],
          message: `Alerta simulada ${new Date().toLocaleTimeString()}`,
          source: ['system', 'user', 'chat'][Math.floor(Math.random() * 3)],
          timestamp: new Date(),
          acknowledged: false,
        };
        setAlerts(prev => [newAlert, ...prev].slice(0, 10));
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [autoRefresh]);

  const filteredAlerts = filter === 'unacknowledged' 
    ? alerts.filter(a => !a.acknowledged)
    : alerts;

  const acknowledgeAlert = (id: number) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === id ? { ...alert, acknowledged: true } : alert
    ));
  };

  const acknowledgeAll = () => {
    setAlerts(prev => prev.map(alert => ({ ...alert, acknowledged: true })));
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `hace ${days} día${days > 1 ? 's' : ''}`;
    if (hours > 0) return `hace ${hours} hora${hours > 1 ? 's' : ''}`;
    if (minutes > 0) return `hace ${minutes} minuto${minutes > 1 ? 's' : ''}`;
    return 'justo ahora';
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Alertas del Sistema</h2>
          <p className="text-gray-600">
            {filteredAlerts.filter(a => !a.acknowledged).length} alertas pendientes
          </p>
        </div>
        
        <div className="flex space-x-3">
          <button
            onClick={() => setFilter(filter === 'all' ? 'unacknowledged' : 'all')}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              filter === 'unacknowledged' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {filter === 'all' ? 'Mostrar Pendientes' : 'Mostrar Todas'}
          </button>
          
          <button
            onClick={acknowledgeAll}
            className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700"
          >
            Marcar Todas como Leídas
          </button>
        </div>
      </div>

      <div className="mb-6">
        <label className="flex items-center space-x-2">
          <input
            type="checkbox"
            checked={autoRefresh}
            onChange={(e) => setAutoRefresh(e.target.checked)}
            className="w-4 h-4 text-blue-600 rounded"
          />
          <span className="text-sm text-gray-700">Auto-refrescar cada 30 segundos</span>
        </label>
      </div>

      <div className="space-y-4">
        {filteredAlerts.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No hay alertas pendientes</p>
          </div>
        ) : (
          filteredAlerts.map((alert) => (
            <div
              key={alert.id}
              className={`p-4 rounded-lg border ${
                !alert.acknowledged 
                  ? 'border-red-200 bg-red-50' 
                  : 'border-gray-200 bg-gray-50'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center space-x-3">
                  <span className="text-xl">{getSourceIcon(alert.source)}</span>
                  <div>
                    <h3 className="font-semibold text-gray-800">{alert.message}</h3>
                    <div className="flex items-center space-x-2 mt-1">
                      {getPriorityBadge(alert.severity)}
                      <span className="text-xs text-gray-500 capitalize">{alert.type}</span>
                      <span className="text-xs text-gray-500">•</span>
                      <span className="text-xs text-gray-500">{formatTime(alert.timestamp)}</span>
                    </div>
                  </div>
                </div>
                
                {!alert.acknowledged && (
                  <button
                    onClick={() => acknowledgeAlert(alert.id)}
                    className="px-3 py-1 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
                  >
                    Marcar como Leído
                  </button>
                )}
              </div>
              
              <div className="mt-3 pt-3 border-t border-gray-200">
                <div className="flex space-x-3">
                  <button className="text-sm text-blue-600 hover:text-blue-800">
                    Ver detalles
                  </button>
                  <button className="text-sm text-gray-600 hover:text-gray-800">
                    Asignar
                  </button>
                  <button className="text-sm text-gray-600 hover:text-gray-800">
                    Exportar
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-8 pt-6 border-t border-gray-200">
        <div className="flex justify-between text-sm text-gray-600">
          <div>
            <span className="font-medium">Resumen:</span>
            <span className="ml-2">
              {alerts.filter(a => a.severity === 'critical').length} críticas,
              {alerts.filter(a => a.severity === 'high').length} altas,
              {alerts.filter(a => a.severity === 'medium').length} medias,
              {alerts.filter(a => a.severity === 'low').length} bajas
            </span>
          </div>
          <div>
            <span className="font-medium">Última actualización:</span>
            <span className="ml-2">{new Date().toLocaleTimeString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
