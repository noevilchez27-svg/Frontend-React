import { useState, FormEvent } from 'react';
import { authService } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const Settings: React.FC = () => {
    const { username } = useAuth();

    // Estados para cambiar contraseña
    const [currentPassword, setCurrentPassword] = useState<string>('');
    const [newPassword, setNewPassword] = useState<string>('');
    const [confirmPassword, setConfirmPassword] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');
    const [success, setSuccess] = useState<string>('');

    // Estados para crear nuevo admin
    const [newAdminUsername, setNewAdminUsername] = useState<string>('');
    const [newAdminPassword, setNewAdminPassword] = useState<string>('');
    const [newAdminConfirmPassword, setNewAdminConfirmPassword] = useState<string>('');
    const [loadingNewAdmin, setLoadingNewAdmin] = useState<boolean>(false);
    const [errorNewAdmin, setErrorNewAdmin] = useState<string>('');
    const [successNewAdmin, setSuccessNewAdmin] = useState<string>('');

    // Estado para las pestañas
    const [activeTab, setActiveTab] = useState<'password' | 'admin'>('password');

    const handleSubmit = async (e: FormEvent): Promise<void> => {
        e.preventDefault();
        setError('');
        setSuccess('');

        // Validaciones
        if (!currentPassword || !newPassword || !confirmPassword) {
            setError('Todos los campos son requeridos');
            return;
        }

        if (newPassword.length < 6) {
            setError('La nueva contraseña debe tener al menos 6 caracteres');
            return;
        }

        if (newPassword !== confirmPassword) {
            setError('Las contraseñas no coinciden');
            return;
        }

        if (currentPassword === newPassword) {
            setError('La nueva contraseña debe ser diferente a la actual');
            return;
        }

        try {
            setLoading(true);
            await authService.changePassword({
                currentPassword,
                newPassword,
            });

            setSuccess('Contraseña actualizada exitosamente');
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Error al cambiar la contraseña');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateAdmin = async (e: FormEvent): Promise<void> => {
        e.preventDefault();
        setErrorNewAdmin('');
        setSuccessNewAdmin('');

        // Validaciones
        if (!newAdminUsername || !newAdminPassword || !newAdminConfirmPassword) {
            setErrorNewAdmin('Todos los campos son requeridos');
            toast.error('Todos los campos son requeridos');
            return;
        }

        if (newAdminPassword.length < 6) {
            setErrorNewAdmin('La contraseña debe tener al menos 6 caracteres');
            toast.error('La contraseña debe tener al menos 6 caracteres');
            return;
        }

        if (newAdminPassword !== newAdminConfirmPassword) {
            setErrorNewAdmin('Las contraseñas no coinciden');
            toast.error('Las contraseñas no coinciden');
            return;
        }

        try {
            setLoadingNewAdmin(true);
            await authService.register({
                username: newAdminUsername,
                password: newAdminPassword,
            });

            setSuccessNewAdmin('Administrador creado exitosamente');
            toast.success('Administrador creado exitosamente');
            setNewAdminUsername('');
            setNewAdminPassword('');
            setNewAdminConfirmPassword('');
        } catch (err: any) {
            const errorMsg = err.response?.data?.message || 'Error al crear administrador';
            setErrorNewAdmin(errorMsg);
            toast.error(errorMsg);
        } finally {
            setLoadingNewAdmin(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-white rounded-lg shadow-md overflow-hidden">
                    {/* Header */}
                    <div className=" from-blue-600 to-blue-700 px-6 py-8">
                        <div className="flex items-center">
                            <div className="bg-white p-3 rounded-full">
                                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                            </div>
                            <div className="ml-4">
                                <h1 className="text-2xl font-bold text-white">Ajustes</h1>
                                <p className="text-blue-100 mt-1">Gestiona la configuración de tu cuenta</p>
                            </div>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="p-6 sm:p-8">
                        {/* User Info */}
                        <div className="mb-8 pb-8 border-b border-gray-200">
                            <h2 className="text-lg font-semibold text-gray-900 mb-4">Información de la cuenta</h2>
                            <div className="bg-gray-50 rounded-lg p-4">
                                <div className="flex items-center">
                                    <div className="bg-blue-100 p-3 rounded-full">
                                        <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                        </svg>
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm text-gray-600">Usuario</p>
                                        <p className="text-lg font-semibold text-gray-900">{username}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Tabs */}
                        <div className="mb-6">
                            <div className="border-b border-gray-200">
                                <nav className="-mb-px flex space-x-8">
                                    <button
                                        onClick={() => setActiveTab('password')}
                                        className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === 'password'
                                                ? 'border-blue-600 text-blue-600'
                                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                            }`}
                                    >
                                        Cambiar contraseña
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('admin')}
                                        className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === 'admin'
                                                ? 'border-blue-600 text-blue-600'
                                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                            }`}
                                    >
                                        Crear Administrador
                                    </button>
                                </nav>
                            </div>
                        </div>

                        {/* Change Password Form */}
                        {activeTab === 'password' && (
                            <div>
                                <form onSubmit={handleSubmit} className="space-y-5">
                                    <div>
                                        <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700 mb-2">
                                            Contraseña actual
                                        </label>
                                        <input
                                            id="currentPassword"
                                            type="password"
                                            value={currentPassword}
                                            onChange={(e) => setCurrentPassword(e.target.value)}
                                            placeholder="Ingresa tu contraseña actual"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-2">
                                            Nueva contraseña
                                        </label>
                                        <input
                                            id="newPassword"
                                            type="password"
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                            placeholder="Ingresa tu nueva contraseña"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        />
                                        <p className="mt-2 text-sm text-gray-500">
                                            Debe tener al menos 6 caracteres
                                        </p>
                                    </div>

                                    <div>
                                        <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
                                            Confirmar nueva contraseña
                                        </label>
                                        <input
                                            id="confirmPassword"
                                            type="password"
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            placeholder="Confirma tu nueva contraseña"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        />
                                    </div>

                                    {/* Error Message */}
                                    {error && (
                                        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
                                            <div className="flex">
                                                <div className="shrink-0">
                                                    <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                                    </svg>
                                                </div>
                                                <div className="ml-3">
                                                    <p className="text-sm text-red-700">{error}</p>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Success Message */}
                                    {success && (
                                        <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded">
                                            <div className="flex">
                                                <div className="shrink-0">
                                                    <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                                    </svg>
                                                </div>
                                                <div className="ml-3">
                                                    <p className="text-sm text-green-700">{success}</p>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Submit Button */}
                                    <div className="flex justify-end pt-4">
                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                        >
                                            {loading ? (
                                                <span className="flex items-center">
                                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                    </svg>
                                                    Actualizando...
                                                </span>
                                            ) : (
                                                'Actualizar contraseña'
                                            )}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )}

                        {/* Create New Admin Form */}
                        {activeTab === 'admin' && (
                            <div>
                                <form onSubmit={handleCreateAdmin} className="space-y-5">
                                    <div>
                                        <label htmlFor="newAdminUsername" className="block text-sm font-medium text-gray-700 mb-2">
                                            Usuario
                                        </label>
                                        <input
                                            id="newAdminUsername"
                                            type="text"
                                            value={newAdminUsername}
                                            onChange={(e) => setNewAdminUsername(e.target.value)}
                                            placeholder="Ingresa el nombre de usuario"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="newAdminPassword" className="block text-sm font-medium text-gray-700 mb-2">
                                            Contraseña
                                        </label>
                                        <input
                                            id="newAdminPassword"
                                            type="password"
                                            value={newAdminPassword}
                                            onChange={(e) => setNewAdminPassword(e.target.value)}
                                            placeholder="Ingresa la contraseña"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        />
                                        <p className="mt-2 text-sm text-gray-500">
                                            Debe tener al menos 6 caracteres
                                        </p>
                                    </div>

                                    <div>
                                        <label htmlFor="newAdminConfirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
                                            Confirmar contraseña
                                        </label>
                                        <input
                                            id="newAdminConfirmPassword"
                                            type="password"
                                            value={newAdminConfirmPassword}
                                            onChange={(e) => setNewAdminConfirmPassword(e.target.value)}
                                            placeholder="Confirma la contraseña"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        />
                                    </div>

                                    {/* Error Message */}
                                    {errorNewAdmin && (
                                        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
                                            <div className="flex">
                                                <div className="shrink-0">
                                                    <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                                    </svg>
                                                </div>
                                                <div className="ml-3">
                                                    <p className="text-sm text-red-700">{errorNewAdmin}</p>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Success Message */}
                                    {successNewAdmin && (
                                        <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded">
                                            <div className="flex">
                                                <div className="shrink-0">
                                                    <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                                    </svg>
                                                </div>
                                                <div className="ml-3">
                                                    <p className="text-sm text-green-700">{successNewAdmin}</p>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Submit Button */}
                                    <div className="flex justify-end pt-4">
                                        <button
                                            type="submit"
                                            disabled={loadingNewAdmin}
                                            className="px-6 py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                        >
                                            {loadingNewAdmin ? (
                                                <span className="flex items-center">
                                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                    </svg>
                                                    Creando...
                                                </span>
                                            ) : (
                                                'Crear Administrador'
                                            )}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Settings;
