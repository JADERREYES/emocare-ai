// admin-panel/src/components/users/UserManagementPanel.tsx
"use client";

import { useState, useEffect, useCallback } from 'react';
import {
    Search,
    Filter,
    UserPlus,
    Download,
    Mail,
    MessageSquare,
    Activity,
    Shield,
    Crown,
    Ban,
    CheckCircle,
    Edit,
    Trash2,
    MoreVertical
} from 'lucide-react';
import { useWebSocket } from '@/hooks/useWebSocket';

interface User {
    id: string;
    name: string;
    email: string;
    status: 'active' | 'inactive' | 'suspended' | 'banned';
    subscription: 'trial' | 'basic' | 'premium' | 'enterprise';
    wellnessScore: number;
    emotionalState: 'high' | 'medium' | 'low';
    isOnline: boolean;
    lastActive: string;
    totalInteractions: number;
    sessionCount: number;
    location?: {
        country: string;
        city: string;
    };
    createdAt: string;
}

interface UserManagementPanelProps {
    initialUsers?: User[];
}

const UserManagementPanel = ({ initialUsers = [] }: UserManagementPanelProps) => {
    const { sendMessage, lastMessage } = useWebSocket();

    const [users, setUsers] = useState<User[]>(initialUsers);
    const [filteredUsers, setFilteredUsers] = useState<User[]>(initialUsers);
    const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set());
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({
        status: 'all',
        subscription: 'all',
        emotionalState: 'all',
        wellnessRange: [0, 100] as [number, number],
        isOnline: 'all',
    });
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [bulkAction, setBulkAction] = useState<string>('');
    const [loading, setLoading] = useState(false);
    const [stats, setStats] = useState({
        total: 0,
        active: 0,
        premium: 0,
        online: 0,
        avgWellness: 0,
    });

    // Cargar usuarios iniciales
    useEffect(() => {
        loadUsers();
    }, []);

    // Procesar actualizaciones en tiempo real
    useEffect(() => {
        if (!lastMessage) return;

        const message = JSON.parse(lastMessage.data);

        switch (message.type) {
            case 'users_list':
                setUsers(message.data.users);
                setStats(message.data.stats);
                break;

            case 'user_updated':
                updateUserInList(message.data);
                break;

            case 'user_created':
                addUserToList(message.data);
                break;

            case 'user_deleted':
                removeUserFromList(message.data.userId);
                break;
        }
    }, [lastMessage]);

    // Filtrar usuarios
    useEffect(() => {
        let result = users;

        // Búsqueda por texto
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            result = result.filter(user =>
                user.name.toLowerCase().includes(term) ||
                user.email.toLowerCase().includes(term)
            );
        }

        // Filtros
        if (filters.status !== 'all') {
            result = result.filter(user => user.status === filters.status);
        }

        if (filters.subscription !== 'all') {
            result = result.filter(user => user.subscription === filters.subscription);
        }

        if (filters.emotionalState !== 'all') {
            result = result.filter(user => user.emotionalState === filters.emotionalState);
        }

        if (filters.isOnline !== 'all') {
            const isOnline = filters.isOnline === 'true';
            result = result.filter(user => user.isOnline === isOnline);
        }

        // Rango de wellness
        result = result.filter(user =>
            user.wellnessScore >= filters.wellnessRange[0] &&
            user.wellnessScore <= filters.wellnessRange[1]
        );

        setFilteredUsers(result);
    }, [users, searchTerm, filters]);

    // Cargar usuarios
    const loadUsers = async () => {
        setLoading(true);
        try {
            sendMessage('get_users', {
                page: 1,
                limit: 100,
                filters: {},
            });
        } catch (error) {
            console.error('Error loading users:', error);
        } finally {
            setLoading(false);
        }
    };

    // Actualizar usuario en lista
    const updateUserInList = (updatedUser: User) => {
        setUsers(prev => prev.map(user =>
            user.id === updatedUser.id ? { ...user, ...updatedUser } : user
        ));
    };

    // Agregar usuario a lista
    const addUserToList = (newUser: User) => {
        setUsers(prev => [newUser, ...prev]);
    };

    // Remover usuario de lista
    const removeUserFromList = (userId: string) => {
        setUsers(prev => prev.filter(user => user.id !== userId));
        setSelectedUsers(prev => {
            const next = new Set(prev);
            next.delete(userId);
            return next;
        });
    };

    // Seleccionar/deseleccionar usuario
    const toggleUserSelection = (userId: string) => {
        setSelectedUsers(prev => {
            const next = new Set(prev);
            if (next.has(userId)) {
                next.delete(userId);
            } else {
                next.add(userId);
            }
            return next;
        });
    };

    // Seleccionar todos
    const toggleSelectAll = () => {
        if (selectedUsers.size === filteredUsers.length) {
            setSelectedUsers(new Set());
        } else {
            setSelectedUsers(new Set(filteredUsers.map(u => u.id)));
        }
    };

    // Aplicar acción masiva
    const applyBulkAction = () => {
        if (!bulkAction || selectedUsers.size === 0) return;

        const updates: any = {};

        switch (bulkAction) {
            case 'activate':
                updates.status = 'active';
                break;
            case 'suspend':
                updates.status = 'suspended';
                break;
            case 'upgrade':
                updates.subscription = 'premium';
                break;
            case 'message':
                // Abrir modal de mensaje masivo
                openBulkMessageModal();
                return;
            case 'export':
                exportSelectedUsers();
                return;
            case 'delete':
                if (confirm(`¿Eliminar ${selectedUsers.size} usuarios?`)) {
                    selectedUsers.forEach(userId => {
                        sendMessage('delete_user', { userId });
                    });
                }
                return;
        }

        // Aplicar actualización a usuarios seleccionados
        selectedUsers.forEach(userId => {
            sendMessage('update_user', { userId, updates });
        });

        setBulkAction('');
    };

    // Exportar usuarios seleccionados
    const exportSelectedUsers = () => {
        const selected = users.filter(user => selectedUsers.has(user.id));
        const data = {
            exportedAt: new Date().toISOString(),
            count: selected.length,
            users: selected.map(user => ({
                id: user.id,
                name: user.name,
                email: user.email,
                status: user.status,
                subscription: user.subscription,
                wellnessScore: user.wellnessScore,
                lastActive: user.lastActive,
                totalInteractions: user.totalInteractions,
            })),
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], {
            type: 'application/json',
        });

        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `emocare-users-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    // Abrir modal de mensaje masivo
    const openBulkMessageModal = () => {
        // Implementar modal de envío masivo
        alert(`Enviar mensaje a ${selectedUsers.size} usuarios`);
    };

    // Abrir editor de usuario
    const openUserEditor = (user: User) => {
        setEditingUser(user);
    };

    // Guardar cambios de usuario
    const saveUserChanges = (updates: Partial<User>) => {
        if (!editingUser) return;

        sendMessage('update_user', {
            userId: editingUser.id,
            updates,
        });

        setEditingUser(null);
    };

    // Obtener color de estado
    const getStatusColor = (status: User['status']) => {
        switch (status) {
            case 'active': return 'text-green-400 bg-green-900/20';
            case 'inactive': return 'text-yellow-400 bg-yellow-900/20';
            case 'suspended': return 'text-orange-400 bg-orange-900/20';
            case 'banned': return 'text-red-400 bg-red-900/20';
        }
    };

    // Obtener color de suscripción
    const getSubscriptionColor = (subscription: User['subscription']) => {
        switch (subscription) {
            case 'premium': return 'text-purple-400 bg-purple-900/20';
            case 'enterprise': return 'text-indigo-400 bg-indigo-900/20';
            case 'basic': return 'text-blue-400 bg-blue-900/20';
            case 'trial': return 'text-gray-400 bg-gray-900/20';
        }
    };

    // Obtener color de estado emocional
    const getEmotionalStateColor = (state: User['emotionalState']) => {
        switch (state) {
            case 'high': return 'text-green-400';
            case 'medium': return 'text-yellow-400';
            case 'low': return 'text-red-400';
        }
    };

    return (
        <div className="bg-gray-900/50 backdrop-blur-sm border border-cyan-500/20 rounded-xl p-5">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 space-y-4 md:space-y-0">
                <div>
                    <h2 className="text-xl font-semibold text-cyan-200">
                        Gestión de Usuarios
                    </h2>
                    <p className="text-sm text-gray-400">
                        {stats.total} usuarios totales • {stats.online} en línea • Wellness promedio: {stats.avgWellness.toFixed(1)}
                    </p>
                </div>

                <div className="flex items-center space-x-2">
                    <button
                        onClick={() => sendMessage('create_test_user', {})}
                        className="px-4 py-2 bg-cyan-700 hover:bg-cyan-600 rounded-lg flex items-center space-x-2"
                    >
                        <UserPlus className="w-4 h-4" />
                        <span>Nuevo Usuario</span>
                    </button>

                    <button
                        onClick={exportSelectedUsers}
                        disabled={selectedUsers.size === 0}
                        className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg flex items-center space-x-2 disabled:opacity-50"
                    >
                        <Download className="w-4 h-4" />
                        <span>Exportar ({selectedUsers.size})</span>
                    </button>
                </div>
            </div>

            {/* Filtros y Búsqueda */}
            <div className="mb-6 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center space-y-3 md:space-y-0 md:space-x-4">
                    {/* Barra de búsqueda */}
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                        <input
                            type="text"
                            placeholder="Buscar usuarios por nombre o email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:border-cyan-500"
                        />
                    </div>

                    {/* Selector de acción masiva */}
                    <div className="flex items-center space-x-2">
                        <select
                            value={bulkAction}
                            onChange={(e) => setBulkAction(e.target.value)}
                            className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:border-cyan-500"
                        >
                            <option value="">Acción masiva</option>
                            <option value="activate">Activar seleccionados</option>
                            <option value="suspend">Suspender seleccionados</option>
                            <option value="upgrade">Upgrade a Premium</option>
                            <option value="message">Enviar mensaje</option>
                            <option value="export">Exportar datos</option>
                            <option value="delete">Eliminar usuarios</option>
                        </select>

                        <button
                            onClick={applyBulkAction}
                            disabled={!bulkAction || selectedUsers.size === 0}
                            className="px-4 py-2 bg-purple-700 hover:bg-purple-600 rounded-lg disabled:opacity-50"
                        >
                            Aplicar
                        </button>
                    </div>
                </div>

                {/* Filtros avanzados */}
                <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                    <select
                        value={filters.status}
                        onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                        className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm"
                    >
                        <option value="all">Todos los estados</option>
                        <option value="active">Activo</option>
                        <option value="inactive">Inactivo</option>
                        <option value="suspended">Suspendido</option>
                        <option value="banned">Baneado</option>
                    </select>

                    <select
                        value={filters.subscription}
                        onChange={(e) => setFilters(prev => ({ ...prev, subscription: e.target.value }))}
                        className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm"
                    >
                        <option value="all">Todas suscripciones</option>
                        <option value="trial">Trial</option>
                        <option value="basic">Basic</option>
                        <option value="premium">Premium</option>
                        <option value="enterprise">Enterprise</option>
                    </select>

                    <select
                        value={filters.emotionalState}
                        onChange={(e) => setFilters(prev => ({ ...prev, emotionalState: e.target.value }))}
                        className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm"
                    >
                        <option value="all">Todos estados</option>
                        <option value="high">Alto</option>
                        <option value="medium">Medio</option>
                        <option value="low">Bajo</option>
                    </select>

                    <select
                        value={filters.isOnline}
                        onChange={(e) => setFilters(prev => ({ ...prev, isOnline: e.target.value }))}
                        className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm"
                    >
                        <option value="all">Online/Offline</option>
                        <option value="true">Solo Online</option>
                        <option value="false">Solo Offline</option>
                    </select>

                    <div className="col-span-2 flex items-center space-x-2">
                        <span className="text-sm text-gray-400 whitespace-nowrap">Wellness:</span>
                        <input
                            type="range"
                            min="0"
                            max="100"
                            value={filters.wellnessRange[0]}
                            onChange={(e) => setFilters(prev => ({
                                ...prev,
                                wellnessRange: [parseInt(e.target.value), prev.wellnessRange[1]]
                            }))}
                            className="flex-1"
                        />
                        <input
                            type="range"
                            min="0"
                            max="100"
                            value={filters.wellnessRange[1]}
                            onChange={(e) => setFilters(prev => ({
                                ...prev,
                                wellnessRange: [prev.wellnessRange[0], parseInt(e.target.value)]
                            }))}
                            className="flex-1"
                        />
                        <span className="text-sm text-gray-300 whitespace-nowrap">
                            {filters.wellnessRange[0]}-{filters.wellnessRange[1]}
                        </span>
                    </div>
                </div>
            </div>

            {/* Tabla de Usuarios */}
            <div className="overflow-x-auto rounded-lg border border-gray-800">
                <table className="w-full">
                    <thead className="bg-gray-900">
                        <tr>
                            <th className="py-3 px-4">
                                <input
                                    type="checkbox"
                                    checked={selectedUsers.size === filteredUsers.length && filteredUsers.length > 0}
                                    onChange={toggleSelectAll}
                                    className="rounded bg-gray-800 border-gray-700"
                                />
                            </th>
                            <th className="py-3 px-4 text-left text-sm font-semibold text-gray-300">
                                Usuario
                            </th>
                            <th className="py-3 px-4 text-left text-sm font-semibold text-gray-300">
                                Estado
                            </th>
                            <th className="py-3 px-4 text-left text-sm font-semibold text-gray-300">
                                Suscripción
                            </th>
                            <th className="py-3 px-4 text-left text-sm font-semibold text-gray-300">
                                Wellness
                            </th>
                            <th className="py-3 px-4 text-left text-sm font-semibold text-gray-300">
                                Actividad
                            </th>
                            <th className="py-3 px-4 text-left text-sm font-semibold text-gray-300">
                                Última Conexión
                            </th>
                            <th className="py-3 px-4 text-left text-sm font-semibold text-gray-300">
                                Acciones
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-800">
                        {loading ? (
                            <tr>
                                <td colSpan={8} className="py-8 text-center text-gray-500">
                                    Cargando usuarios...
                                </td>
                            </tr>
                        ) : filteredUsers.length === 0 ? (
                            <tr>
                                <td colSpan={8} className="py-8 text-center text-gray-500">
                                    No se encontraron usuarios con los filtros aplicados
                                </td>
                            </tr>
                        ) : (
                            filteredUsers.map(user => (
                                <tr
                                    key={user.id}
                                    className={`hover:bg-gray-800/50 ${selectedUsers.has(user.id) ? 'bg-cyan-900/10' : ''}`}
                                >
                                    <td className="py-3 px-4">
                                        <input
                                            type="checkbox"
                                            checked={selectedUsers.has(user.id)}
                                            onChange={() => toggleUserSelection(user.id)}
                                            className="rounded bg-gray-800 border-gray-700"
                                        />
                                    </td>

                                    <td className="py-3 px-4">
                                        <div className="flex items-center space-x-3">
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${user.isOnline ? 'bg-green-900/30' : 'bg-gray-800'
                                                }`}>
                                                {user.isOnline ? (
                                                    <div className="w-2 h-2 rounded-full bg-green-500" />
                                                ) : (
                                                    <div className="w-2 h-2 rounded-full bg-gray-500" />
                                                )}
                                            </div>

                                            <div>
                                                <div className="font-medium text-gray-200">
                                                    {user.name}
                                                </div>
                                                <div className="text-sm text-gray-400">
                                                    {user.email}
                                                </div>
                                            </div>
                                        </div>
                                    </td>

                                    <td className="py-3 px-4">
                                        <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(user.status)}`}>
                                            {user.status === 'active' ? 'Activo' :
                                                user.status === 'inactive' ? 'Inactivo' :
                                                    user.status === 'suspended' ? 'Suspendido' : 'Baneado'}
                                        </span>
                                    </td>

                                    <td className="py-3 px-4">
                                        <div className="flex items-center space-x-2">
                                            <span className={`px-2 py-1 rounded-full text-xs ${getSubscriptionColor(user.subscription)}`}>
                                                {user.subscription}
                                            </span>
                                            {user.subscription === 'premium' && (
                                                <Crown className="w-4 h-4 text-yellow-500" />
                                            )}
                                        </div>
                                    </td>

                                    <td className="py-3 px-4">
                                        <div className="flex items-center space-x-2">
                                            <div className="w-16 bg-gray-800 rounded-full h-2 overflow-hidden">
                                                <div
                                                    className={`h-full ${user.wellnessScore >= 70 ? 'bg-green-500' :
                                                        user.wellnessScore >= 40 ? 'bg-yellow-500' : 'bg-red-500'
                                                        }`}
                                                    style={{ width: `${user.wellnessScore}%` }}
                                                />
                                            </div>
                                            <span className={`text-sm font-medium ${getEmotionalStateColor(user.emotionalState)}`}>
                                                {user.wellnessScore}
                                            </span>
                                        </div>
                                    </td>

                                    <td className="py-3 px-4">
                                        <div className="text-sm text-gray-300">
                                            {user.totalInteractions.toLocaleString()} interacciones
                                        </div>
                                        <div className="text-xs text-gray-500">
                                            {user.sessionCount} sesiones
                                        </div>
                                    </td>

                                    <td className="py-3 px-4">
                                        <div className="text-sm text-gray-300">
                                            {new Date(user.lastActive).toLocaleDateString('es-ES')}
                                        </div>
                                        <div className="text-xs text-gray-500">
                                            {new Date(user.lastActive).toLocaleTimeString('es-ES', {
                                                hour: '2-digit',
                                                minute: '2-digit',
                                            })}
                                        </div>
                                    </td>

                                    <td className="py-3 px-4">
                                        <div className="flex items-center space-x-2">
                                            <button
                                                onClick={() => openUserEditor(user)}
                                                className="p-1 hover:bg-gray-700 rounded"
                                                title="Editar usuario"
                                            >
                                                <Edit className="w-4 h-4 text-gray-400" />
                                            </button>

                                            <button
                                                onClick={() => sendMessage('send_message', { userId: user.id })}
                                                className="p-1 hover:bg-gray-700 rounded"
                                                title="Enviar mensaje"
                                            >
                                                <MessageSquare className="w-4 h-4 text-blue-400" />
                                            </button>

                                            <button
                                                onClick={() => sendMessage('toggle_user_status', {
                                                    userId: user.id,
                                                    status: user.status === 'active' ? 'suspended' : 'active'
                                                })}
                                                className="p-1 hover:bg-gray-700 rounded"
                                                title={user.status === 'active' ? 'Suspender' : 'Activar'}
                                            >
                                                {user.status === 'active' ? (
                                                    <Ban className="w-4 h-4 text-orange-400" />
                                                ) : (
                                                    <CheckCircle className="w-4 h-4 text-green-400" />
                                                )}
                                            </button>

                                            <div className="relative">
                                                <button className="p-1 hover:bg-gray-700 rounded">
                                                    <MoreVertical className="w-4 h-4 text-gray-400" />
                                                </button>

                                                {/* Dropdown menu */}
                                                <div className="absolute right-0 mt-1 w-48 bg-gray-900 border border-gray-800 rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                                                    <button
                                                        onClick={() => sendMessage('impersonate_user', { userId: user.id })}
                                                        className="w-full px-4 py-2 text-left text-sm hover:bg-gray-800"
                                                    >
                                                        <Shield className="w-4 h-4 inline mr-2" />
                                                        Impersonar usuario
                                                    </button>

                                                    <button
                                                        onClick={() => sendMessage('reset_password', { userId: user.id })}
                                                        className="w-full px-4 py-2 text-left text-sm hover:bg-gray-800"
                                                    >
                                                        <Activity className="w-4 h-4 inline mr-2" />
                                                        Resetear contraseña
                                                    </button>

                                                    <button
                                                        onClick={() => {
                                                            if (confirm(`¿Eliminar usuario ${user.name}?`)) {
                                                                sendMessage('delete_user', { userId: user.id });
                                                            }
                                                        }}
                                                        className="w-full px-4 py-2 text-left text-sm text-red-400 hover:bg-gray-800"
                                                    >
                                                        <Trash2 className="w-4 h-4 inline mr-2" />
                                                        Eliminar usuario
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Paginación */}
            <div className="flex items-center justify-between mt-4">
                <div className="text-sm text-gray-400">
                    Mostrando {filteredUsers.length} de {users.length} usuarios
                </div>

                <div className="flex items-center space-x-2">
                    <button className="px-3 py-1 bg-gray-800 hover:bg-gray-700 rounded text-sm">
                        Anterior
                    </button>

                    <span className="px-3 py-1 bg-cyan-900/30 text-cyan-300 rounded text-sm">
                        1
                    </span>

                    <button className="px-3 py-1 bg-gray-800 hover:bg-gray-700 rounded text-sm">
                        Siguiente
                    </button>
                </div>
            </div>

            {/* Editor de Usuario (Modal) */}
            {editingUser && (
                <UserEditorModal
                    user={editingUser}
                    onSave={saveUserChanges}
                    onClose={() => setEditingUser(null)}
                />
            )}
        </div>
    );
};

// Modal Editor de Usuario
interface UserEditorModalProps {
    user: User;
    onSave: (updates: Partial<User>) => void;
    onClose: () => void;
}

const UserEditorModal = ({ user, onSave, onClose }: UserEditorModalProps) => {
    const [edits, setEdits] = useState<Partial<User>>({});
    const [saving, setSaving] = useState(false);

    const handleSave = async () => {
        setSaving(true);
        try {
            await onSave(edits);
            onClose();
        } catch (error) {
            console.error('Error saving user:', error);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-900 border border-cyan-500/30 rounded-xl w-full max-w-2xl">
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-800 flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-cyan-200">
                        Editar Usuario: {user.name}
                    </h3>
                    <button
                        onClick={onClose}
                        className="p-1 hover:bg-gray-800 rounded"
                    >
                        ✕
                    </button>
                </div>

                {/* Contenido */}
                <div className="p-6 space-y-4">
                    {/* Información básica */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">
                                Nombre
                            </label>
                            <input
                                type="text"
                                defaultValue={user.name}
                                onChange={(e) => setEdits({ ...edits, name: e.target.value })}
                                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">
                                Email
                            </label>
                            <input
                                type="email"
                                defaultValue={user.email}
                                onChange={(e) => setEdits({ ...edits, email: e.target.value })}
                                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg"
                            />
                        </div>
                    </div>

                    {/* Estado y Suscripción */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">
                                Estado
                            </label>
                            <select
                                defaultValue={user.status}
                                onChange={(e) => setEdits({ ...edits, status: e.target.value as User['status'] })}
                                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg"
                            >
                                <option value="active">Activo</option>
                                <option value="inactive">Inactivo</option>
                                <option value="suspended">Suspendido</option>
                                <option value="banned">Baneado</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">
                                Suscripción
                            </label>
                            <select
                                defaultValue={user.subscription}
                                onChange={(e) => setEdits({ ...edits, subscription: e.target.value as User['subscription'] })}
                                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg"
                            >
                                <option value="trial">Trial</option>
                                <option value="basic">Basic</option>
                                <option value="premium">Premium</option>
                                <option value="enterprise">Enterprise</option>
                            </select>
                        </div>
                    </div>

                    {/* Wellness Score */}
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">
                            Wellness Score: {edits.wellnessScore !== undefined ? edits.wellnessScore : user.wellnessScore}
                        </label>
                        <input
                            type="range"
                            min="0"
                            max="100"
                            defaultValue={user.wellnessScore}
                            onChange={(e) => setEdits({ ...edits, wellnessScore: parseInt(e.target.value) })}
                            className="w-full"
                        />
                        <div className="flex justify-between text-xs text-gray-500 mt-1">
                            <span>0 (Bajo)</span>
                            <span>50 (Medio)</span>
                            <span>100 (Alto)</span>
                        </div>
                    </div>

                    {/* Notas adicionales */}
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">
                            Notas del administrador
                        </label>
                        <textarea
                            rows={3}
                            placeholder="Agregar notas sobre este usuario..."
                            className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
                            // CORRECCIÓN AQUÍ:
                            value={(edits as any).adminNotes || ''}
                            onChange={(e) => setEdits({ ...edits, location: { ...user.location, city: e.target.value } as any })} // Ajuste temporal si no hay campo notes
                        />
                    </div>
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-gray-800 flex items-center justify-end space-x-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg"
                    >
                        Cancelar
                    </button>

                    <button
                        onClick={handleSave}
                        disabled={saving || Object.keys(edits).length === 0}
                        className="px-4 py-2 bg-cyan-700 hover:bg-cyan-600 rounded-lg disabled:opacity-50"
                    >
                        {saving ? 'Guardando...' : 'Guardar Cambios'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default UserManagementPanel;