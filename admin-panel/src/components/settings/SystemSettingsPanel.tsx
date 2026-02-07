// admin-panel/src/components/settings/SystemSettingsPanel.tsx
"use client";

import { useState, useEffect } from 'react';
import {
    Save,
    RefreshCw,
    Database,
    Cpu,
    Bell,
    Shield,
    Globe,
    Code,
    Zap,
    Cloud,
    Lock,
    Mail,
    MessageSquare
} from 'lucide-react';
import { useWebSocket } from '@/hooks/useWebSocket';

interface SystemSettings {
    general: {
        siteName: string;
        siteUrl: string;
        timezone: string;
        defaultLanguage: string;
        maintenanceMode: boolean;
    };
    ai: {
        model: string;
        temperature: number;
        maxTokens: number;
        personality: string;
        responseSpeed: number;
    };
    notifications: {
        enabled: boolean;
        emailEnabled: boolean;
        pushEnabled: boolean;
        smsEnabled: boolean;
        alertThreshold: number;
    };
    security: {
        require2FA: boolean;
        sessionTimeout: number;
        maxLoginAttempts: number;
        ipWhitelist: string[];
    };
    integrations: {
        emailService: string;
        smsService: string;
        paymentGateway: string;
        analyticsEnabled: boolean;
    };
}

const SystemSettingsPanel = () => {
    const { sendMessage, lastMessage } = useWebSocket();
    const [settings, setSettings] = useState<SystemSettings>(getDefaultSettings());
    const [unsavedChanges, setUnsavedChanges] = useState(false);
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState('general');

    // Cargar configuración
    useEffect(() => {
        sendMessage('get_system_settings', {});
    }, []);

    // Procesar respuesta
    useEffect(() => {
        if (!lastMessage) return;

        const message = JSON.parse(lastMessage.data);
        if (message.type === 'system_settings') {
            setSettings(message.data);
        }
    }, [lastMessage]);

    // Detectar cambios
    useEffect(() => {
        // Esta sería la lógica para detectar cambios vs configuración original
        setUnsavedChanges(true);
    }, [settings]);

    // Guardar configuración
    const saveSettings = async () => {
        setSaving(true);
        try {
            sendMessage('save_system_settings', { settings });
            setTimeout(() => {
                setSaving(false);
                setUnsavedChanges(false);
                // Mostrar notificación de éxito
                alert('Configuración guardada exitosamente');
            }, 1000);
        } catch (error) {
            console.error('Error saving settings:', error);
            setSaving(false);
        }
    };

    // Restablecer configuración
    const resetSettings = () => {
        if (confirm('¿Restablecer toda la configuración a valores por defecto?')) {
            setSettings(getDefaultSettings());
        }
    };

    // Actualizar configuración
    const updateSetting = (category: keyof SystemSettings, key: string, value: any) => {
        setSettings(prev => ({
            ...prev,
            [category]: {
                ...prev[category],
                [key]: value,
            },
        }));
    };

    // Tabs de configuración
    const tabs = [
        { id: 'general', label: 'General', icon: Globe },
        { id: 'ai', label: 'Configuración IA', icon: Cpu },
        { id: 'notifications', label: 'Notificaciones', icon: Bell },
        { id: 'security', label: 'Seguridad', icon: Shield },
        { id: 'integrations', label: 'Integraciones', icon: Code },
        { id: 'performance', label: 'Rendimiento', icon: Zap },
        { id: 'backup', label: 'Backup', icon: Database },
    ];

    return (
        <div className="bg-gray-900/50 backdrop-blur-sm border border-cyan-500/20 rounded-xl p-5">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-xl font-semibold text-cyan-200">
                        Configuración del Sistema
                    </h2>
                    <p className="text-sm text-gray-400">
                        Configuración global de EmoCare AI
                    </p>
                </div>

                <div className="flex items-center space-x-3">
                    <button
                        onClick={resetSettings}
                        className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg flex items-center space-x-2"
                    >
                        <RefreshCw className="w-4 h-4" />
                        <span>Restablecer</span>
                    </button>

                    <button
                        onClick={saveSettings}
                        disabled={!unsavedChanges || saving}
                        className="px-4 py-2 bg-cyan-700 hover:bg-cyan-600 rounded-lg flex items-center space-x-2 disabled:opacity-50"
                    >
                        <Save className="w-4 h-4" />
                        <span>{saving ? 'Guardando...' : 'Guardar Cambios'}</span>
                    </button>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-800 mb-6">
                {tabs.map(tab => {
                    const Icon = tab.icon;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-4 py-2 flex items-center space-x-2 border-b-2 transition-colors ${activeTab === tab.id
                                    ? 'border-cyan-500 text-cyan-300'
                                    : 'border-transparent text-gray-400 hover:text-gray-300'
                                }`}
                        >
                            <Icon className="w-4 h-4" />
                            <span>{tab.label}</span>
                        </button>
                    );
                })}
            </div>

            {/* Contenido de la pestaña activa */}
            <div className="space-y-6">
                {activeTab === 'general' && (
                    <GeneralSettings
                        settings={settings.general}
                        onChange={(key, value) => updateSetting('general', key, value)}
                    />
                )}

                {activeTab === 'ai' && (
                    <AISettings
                        settings={settings.ai}
                        onChange={(key, value) => updateSetting('ai', key, value)}
                    />
                )}

                {activeTab === 'notifications' && (
                    <NotificationSettings
                        settings={settings.notifications}
                        onChange={(key, value) => updateSetting('notifications', key, value)}
                    />
                )}

                {activeTab === 'security' && (
                    <SecuritySettings
                        settings={settings.security}
                        onChange={(key, value) => updateSetting('security', key, value)}
                    />
                )}

                {activeTab === 'integrations' && (
                    <IntegrationSettings
                        settings={settings.integrations}
                        onChange={(key, value) => updateSetting('integrations', key, value)}
                    />
                )}

                {activeTab === 'performance' && (
                    <PerformanceSettings />
                )}

                {activeTab === 'backup' && (
                    <BackupSettings />
                )}
            </div>

            {/* Estado del sistema */}
            <div className="mt-8 pt-6 border-t border-gray-800">
                <h3 className="text-lg font-semibold text-gray-300 mb-4">
                    Estado del Sistema
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-gray-800/30 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-gray-400">Uso de CPU</span>
                            <Cpu className="w-5 h-5 text-green-500" />
                        </div>
                        <div className="text-2xl font-bold text-white">24%</div>
                        <div className="h-2 bg-gray-700 rounded-full mt-2 overflow-hidden">
                            <div className="h-full bg-green-500 rounded-full" style={{ width: '24%' }} />
                        </div>
                    </div>

                    <div className="p-4 bg-gray-800/30 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-gray-400">Memoria</span>
                            <Database className="w-5 h-5 text-blue-500" />
                        </div>
                        <div className="text-2xl font-bold text-white">1.2GB/4GB</div>
                        <div className="h-2 bg-gray-700 rounded-full mt-2 overflow-hidden">
                            <div className="h-full bg-blue-500 rounded-full" style={{ width: '30%' }} />
                        </div>
                    </div>

                    <div className="p-4 bg-gray-800/30 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-gray-400">Conexiones Activas</span>
                            <Cloud className="w-5 h-5 text-purple-500" />
                        </div>
                        <div className="text-2xl font-bold text-white">428</div>
                        <div className="text-sm text-gray-400 mt-1">+12 en la última hora</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Configuración General
const GeneralSettings = ({ settings, onChange }: any) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
                Nombre del Sitio
            </label>
            <input
                type="text"
                value={settings.siteName}
                onChange={(e) => onChange('siteName', e.target.value)}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg"
            />
        </div>

        <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
                URL del Sitio
            </label>
            <input
                type="url"
                value={settings.siteUrl}
                onChange={(e) => onChange('siteUrl', e.target.value)}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg"
            />
        </div>

        <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
                Zona Horaria
            </label>
            <select
                value={settings.timezone}
                onChange={(e) => onChange('timezone', e.target.value)}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg"
            >
                <option value="America/Mexico_City">CDMX (UTC-6)</option>
                <option value="America/Bogota">Bogotá (UTC-5)</option>
                <option value="America/Buenos_Aires">Buenos Aires (UTC-3)</option>
                <option value="Europe/Madrid">Madrid (UTC+1)</option>
            </select>
        </div>

        <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
                Idioma por Defecto
            </label>
            <select
                value={settings.defaultLanguage}
                onChange={(e) => onChange('defaultLanguage', e.target.value)}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg"
            >
                <option value="es">Español</option>
                <option value="en">English</option>
                <option value="pt">Português</option>
            </select>
        </div>

        <div className="md:col-span-2">
            <label className="flex items-center space-x-2">
                <input
                    type="checkbox"
                    checked={settings.maintenanceMode}
                    onChange={(e) => onChange('maintenanceMode', e.target.checked)}
                    className="rounded bg-gray-800 border-gray-700"
                />
                <span className="text-sm text-gray-400">Modo Mantenimiento</span>
            </label>
            <p className="text-xs text-gray-500 mt-1">
                Cuando está activado, solo los administradores pueden acceder al sitio
            </p>
        </div>
    </div>
);

// Configuración de IA
const AISettings = ({ settings, onChange }: any) => (
    <div className="space-y-6">
        <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
                Modelo de IA
            </label>
            <select
                value={settings.model}
                onChange={(e) => onChange('model', e.target.value)}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg"
            >
                <option value="gemini-pro">Gemini Pro</option>
                <option value="gpt-4">GPT-4</option>
                <option value="claude-3">Claude 3</option>
                <option value="llama-2">Llama 2</option>
            </select>
        </div>

        <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
                Creatividad (Temperatura): {settings.temperature.toFixed(1)}
            </label>
            <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={settings.temperature}
                onChange={(e) => onChange('temperature', parseFloat(e.target.value))}
                className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Preciso (0.0)</span>
                <span>Balanceado (0.5)</span>
                <span>Creativo (1.0)</span>
            </div>
        </div>

        <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
                Máximo de Tokens: {settings.maxTokens}
            </label>
            <input
                type="range"
                min="100"
                max="2000"
                step="100"
                value={settings.maxTokens}
                onChange={(e) => onChange('maxTokens', parseInt(e.target.value))}
                className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Corto (100)</span>
                <span>Medio (1000)</span>
                <span>Largo (2000)</span>
            </div>
        </div>

        <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
                Personalidad del Asistente
            </label>
            <select
                value={settings.personality}
                onChange={(e) => onChange('personality', e.target.value)}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg"
            >
                <option value="empathetic">Empático</option>
                <option value="professional">Profesional</option>
                <option value="friendly">Amigable</option>
                <option value="motivational">Motivacional</option>
            </select>
        </div>

        <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
                Velocidad de Respuesta: {settings.responseSpeed}ms
            </label>
            <input
                type="range"
                min="100"
                max="3000"
                step="100"
                value={settings.responseSpeed}
                onChange={(e) => onChange('responseSpeed', parseInt(e.target.value))}
                className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Instantáneo (100ms)</span>
                <span>Normal (1000ms)</span>
                <span>Pausado (3000ms)</span>
            </div>
        </div>
    </div>
);

// Configuración de Notificaciones
const NotificationSettings = ({ settings, onChange }: any) => (
    <div className="space-y-6">
        <div className="space-y-4">
            <label className="flex items-center justify-between">
                <div>
                    <span className="text-sm font-medium text-gray-400">
                        Notificaciones Habilitadas
                    </span>
                    <p className="text-xs text-gray-500">
                        Activar/desactivar todo el sistema de notificaciones
                    </p>
                </div>
                <input
                    type="checkbox"
                    checked={settings.enabled}
                    onChange={(e) => onChange('enabled', e.target.checked)}
                    className="rounded bg-gray-800 border-gray-700"
                />
            </label>

            <label className="flex items-center justify-between">
                <div>
                    <span className="text-sm font-medium text-gray-400">
                        Notificaciones por Email
                    </span>
                    <p className="text-xs text-gray-500">
                        Enviar notificaciones por correo electrónico
                    </p>
                </div>
                <input
                    type="checkbox"
                    checked={settings.emailEnabled}
                    onChange={(e) => onChange('emailEnabled', e.target.checked)}
                    className="rounded bg-gray-800 border-gray-700"
                />
            </label>

            <label className="flex items-center justify-between">
                <div>
                    <span className="text-sm font-medium text-gray-400">
                        Notificaciones Push
                    </span>
                    <p className="text-xs text-gray-500">
                        Enviar notificaciones push a dispositivos
                    </p>
                </div>
                <input
                    type="checkbox"
                    checked={settings.pushEnabled}
                    onChange={(e) => onChange('pushEnabled', e.target.checked)}
                    className="rounded bg-gray-800 border-gray-700"
                />
            </label>

            <label className="flex items-center justify-between">
                <div>
                    <span className="text-sm font-medium text-gray-400">
                        Notificaciones SMS
                    </span>
                    <p className="text-xs text-gray-500">
                        Enviar notificaciones por SMS (requiere créditos)
                    </p>
                </div>
                <input
                    type="checkbox"
                    checked={settings.smsEnabled}
                    onChange={(e) => onChange('smsEnabled', e.target.checked)}
                    className="rounded bg-gray-800 border-gray-700"
                />
            </label>
        </div>

        <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
                Umbral de Alerta: Wellness ≤ {settings.alertThreshold}
            </label>
            <input
                type="range"
                min="0"
                max="100"
                value={settings.alertThreshold}
                onChange={(e) => onChange('alertThreshold', parseInt(e.target.value))}
                className="w-full"
            />
            <p className="text-xs text-gray-500 mt-1">
                Notificar a administradores cuando un usuario tenga wellness score igual o menor a este valor
            </p>
        </div>
    </div>
);

// Configuración de Seguridad
const SecuritySettings = ({ settings, onChange }: any) => (
    <div className="space-y-6">
        <div className="space-y-4">
            <label className="flex items-center justify-between">
                <div>
                    <span className="text-sm font-medium text-gray-400">
                        Requerir 2FA para Administradores
                    </span>
                    <p className="text-xs text-gray-500">
                        Autenticación de dos factores obligatoria para el panel de administración
                    </p>
                </div>
                <input
                    type="checkbox"
                    checked={settings.require2FA}
                    onChange={(e) => onChange('require2FA', e.target.checked)}
                    className="rounded bg-gray-800 border-gray-700"
                />
            </label>

            <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                    Tiempo de Expiración de Sesión: {settings.sessionTimeout} minutos
                </label>
                <input
                    type="range"
                    min="15"
                    max="1440"
                    step="15"
                    value={settings.sessionTimeout}
                    onChange={(e) => onChange('sessionTimeout', parseInt(e.target.value))}
                    className="w-full"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                    Máximo de Intentos de Login: {settings.maxLoginAttempts}
                </label>
                <input
                    type="range"
                    min="3"
                    max="10"
                    step="1"
                    value={settings.maxLoginAttempts}
                    onChange={(e) => onChange('maxLoginAttempts', parseInt(e.target.value))}
                    className="w-full"
                />
                <p className="text-xs text-gray-500 mt-1">
                    Después de {settings.maxLoginAttempts} intentos fallidos, la cuenta será bloqueada temporalmente
                </p>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                    Whitelist de IPs (separadas por coma)
                </label>
                <textarea
                    value={settings.ipWhitelist.join(', ')}
                    onChange={(e) => onChange('ipWhitelist', e.target.value.split(',').map(ip => ip.trim()))}
                    rows={3}
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg"
                    placeholder="192.168.1.1, 10.0.0.1"
                />
                <p className="text-xs text-gray-500 mt-1">
                    Solo estas IPs podrán acceder al panel de administración. Dejar vacío para permitir todas.
                </p>
            </div>
        </div>
    </div>
);

// Configuración de Integraciones
const IntegrationSettings = ({ settings, onChange }: any) => (
    <div className="space-y-6">
        <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
                Servicio de Email
            </label>
            <select
                value={settings.emailService}
                onChange={(e) => onChange('emailService', e.target.value)}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg"
            >
                <option value="sendgrid">SendGrid</option>
                <option value="mailgun">Mailgun</option>
                <option value="smtp">SMTP Personalizado</option>
                <option value="none">Desactivado</option>
            </select>
        </div>

        <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
                Servicio de SMS
            </label>
            <select
                value={settings.smsService}
                onChange={(e) => onChange('smsService', e.target.value)}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg"
            >
                <option value="twilio">Twilio</option>
                <option value="plivo">Plivo</option>
                <option value="nexmo">Vonage (Nexmo)</option>
                <option value="none">Desactivado</option>
            </select>
        </div>

        <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
                Pasarela de Pago
            </label>
            <select
                value={settings.paymentGateway}
                onChange={(e) => onChange('paymentGateway', e.target.value)}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg"
            >
                <option value="stripe">Stripe</option>
                <option value="paypal">PayPal</option>
                <option value="mercadopago">MercadoPago</option>
                <option value="none">Desactivado</option>
            </select>
        </div>

        <label className="flex items-center justify-between">
            <div>
                <span className="text-sm font-medium text-gray-400">
                    Analytics Habilitado
                </span>
                <p className="text-xs text-gray-500">
                    Recolectar datos de uso para mejorar el servicio
                </p>
            </div>
            <input
                type="checkbox"
                checked={settings.analyticsEnabled}
                onChange={(e) => onChange('analyticsEnabled', e.target.checked)}
                className="rounded bg-gray-800 border-gray-700"
            />
        </label>
    </div>
);

// Configuración de Rendimiento
const PerformanceSettings = () => (
    <div className="space-y-6">
        <div className="p-4 bg-gray-800/30 rounded-lg">
            <h4 className="text-sm font-semibold text-gray-300 mb-2">
                Optimización de Caché
            </h4>
            <div className="space-y-2">
                <button className="w-full px-4 py-2 bg-cyan-700 hover:bg-cyan-600 rounded text-sm">
                    Limpiar Caché
                </button>
                <button className="w-full px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded text-sm">
                    Reconstruir Índices
                </button>
            </div>
        </div>

        <div className="p-4 bg-gray-800/30 rounded-lg">
            <h4 className="text-sm font-semibold text-gray-300 mb-2">
                Optimización de Base de Datos
            </h4>
            <div className="space-y-2">
                <button className="w-full px-4 py-2 bg-blue-700 hover:bg-blue-600 rounded text-sm">
                    Optimizar Tablas
                </button>
                <button className="w-full px-4 py-2 bg-purple-700 hover:bg-purple-600 rounded text-sm">
                    Analizar Rendimiento
                </button>
            </div>
        </div>
    </div>
);

// Configuración de Backup
const BackupSettings = () => (
    <div className="space-y-6">
        <div className="p-4 bg-gray-800/30 rounded-lg">
            <h4 className="text-sm font-semibold text-gray-300 mb-2">
                Backup Manual
            </h4>
            <p className="text-sm text-gray-400 mb-3">
                Último backup: Hace 2 días
            </p>
            <div className="space-y-2">
                <button className="w-full px-4 py-2 bg-green-700 hover:bg-green-600 rounded text-sm">
                    Crear Backup Ahora
                </button>
                <button className="w-full px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded text-sm">
                    Ver Backups Anteriores
                </button>
            </div>
        </div>

        <div className="p-4 bg-gray-800/30 rounded-lg">
            <h4 className="text-sm font-semibold text-gray-300 mb-2">
                Configuración Automática de Backup
            </h4>
            <div className="space-y-3">
                <label className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">Backup Diario</span>
                    <input type="checkbox" className="rounded bg-gray-800 border-gray-700" />
                </label>
                <label className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">Backup Semanal</span>
                    <input type="checkbox" className="rounded bg-gray-800 border-gray-700" />
                </label>
                <label className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">Backup Mensual</span>
                    <input type="checkbox" className="rounded bg-gray-800 border-gray-700" />
                </label>
            </div>
        </div>
    </div>
);

// Configuración por defecto
const getDefaultSettings = (): SystemSettings => ({
    general: {
        siteName: 'EmoCare AI',
        siteUrl: 'https://emocare.ai',
        timezone: 'America/Mexico_City',
        defaultLanguage: 'es',
        maintenanceMode: false,
    },
    ai: {
        model: 'gemini-pro',
        temperature: 0.7,
        maxTokens: 1000,
        personality: 'empathetic',
        responseSpeed: 1000,
    },
    notifications: {
        enabled: true,
        emailEnabled: true,
        pushEnabled: true,
        smsEnabled: false,
        alertThreshold: 30,
    },
    security: {
        require2FA: true,
        sessionTimeout: 120,
        maxLoginAttempts: 5,
        ipWhitelist: [],
    },
    integrations: {
        emailService: 'sendgrid',
        smsService: 'twilio',
        paymentGateway: 'stripe',
        analyticsEnabled: true,
    },
});

export default SystemSettingsPanel;