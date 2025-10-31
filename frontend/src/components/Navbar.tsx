import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar: React.FC = () => {
    const { isAuthenticated, username, logout } = useAuth();
    const location = useLocation();

    const isAdminRoute = location.pathname.startsWith('/admin');

    return (
        <nav className="bg-white shadow-lg sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <Link to="/" className="flex items-center space-x-2">
                        <div className="bg-blue-600 p-2 rounded-lg">
                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                            </svg>
                        </div>
                        <span className="text-xl font-bold text-gray-900">ApparelCo</span>
                    </Link>

                    {/* Navigation Links */}
                    {!isAdminRoute && (
                        <div className="hidden md:flex items-center space-x-8">
                            <Link to="/" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
                                Inicio
                            </Link>
                            <Link to="/categoria/novedades" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
                                Novedades
                            </Link>
                            <Link to="/categoria/hombre" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
                                Hombre
                            </Link>
                            <Link to="/categoria/mujer" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
                                Mujer
                            </Link>
                            <Link to="/categoria/niños" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
                                Niños
                            </Link>
                        </div>
                    )}

                    {/* Admin Navigation */}
                    {isAdminRoute && isAuthenticated && (
                        <div className="hidden md:flex items-center space-x-8">
                            <Link to="/admin" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
                                Gestión de Prendas
                            </Link>
                            <Link to="/admin/settings" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
                                Ajustes
                            </Link>
                        </div>
                    )}

                    {/* Right Side Icons */}
                    <div className="flex items-center space-x-4">
                        {/* User Menu */}
                        {isAuthenticated ? (
                            <div className="flex items-center space-x-3">
                                <span className="text-sm text-gray-700 hidden sm:block">
                                    Hola, <span className="font-semibold">{username}</span>
                                </span>
                                <button
                                    onClick={logout}
                                    className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
                                >
                                    Cerrar Sesión
                                </button>
                            </div>
                        ) : (
                            <Link
                                to="/login"
                                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                Iniciar Sesión
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
