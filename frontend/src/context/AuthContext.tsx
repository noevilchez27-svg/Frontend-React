import { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { authService } from '../services/authService';
import type { LoginRequest } from '../types';

interface AuthContextType {
    isAuthenticated: boolean;
    username: string | null;
    login: (credentials: LoginRequest) => Promise<void>;
    logout: () => void;
    loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
    const [username, setUsername] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const savedUsername = localStorage.getItem('username');

        if (token && savedUsername) {
            authService.testAuth()
                .then((isValid) => {
                    if (isValid) {
                        setIsAuthenticated(true);
                        setUsername(savedUsername);
                    } else {
                        localStorage.removeItem('token');
                        localStorage.removeItem('username');
                    }
                })
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

    const login = async (credentials: LoginRequest): Promise<void> => {
        try {
            const response = await authService.login(credentials);
            localStorage.setItem('token', response.token);
            localStorage.setItem('username', response.username);
            setIsAuthenticated(true);
            setUsername(response.username);
        } catch (error) {
            throw error;
        }
    };

    const logout = (): void => {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        setIsAuthenticated(false);
        setUsername(null);
    };

    return (
        <AuthContext.Provider value={{ isAuthenticated, username, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth debe ser usado dentro de un AuthProvider');
    }
    return context;
};
