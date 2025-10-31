import api from '../api/axiosConfig';
import type { LoginRequest, LoginResponse, RegisterAdmin, ChangePasswordRequest } from '../types';

export const authService = {
  // Login
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>('/auth/login', credentials);
    return response.data;
  },

  // Registro de admin
  register: async (data: RegisterAdmin): Promise<void> => {
    await api.post('/auth/register', data);
  },

  // Test de autenticación
  testAuth: async (): Promise<boolean> => {
    try {
      await api.get('/auth/test-auth');
      return true;
    } catch {
      return false;
    }
  },

  // Cambiar contraseña
  changePassword: async (data: ChangePasswordRequest): Promise<void> => {
    await api.post('/auth/change-password', data);
  },
};
