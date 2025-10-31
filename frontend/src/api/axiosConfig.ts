import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5106/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar el token JWT automáticamente
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejo de errores global
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl: string | undefined = error.config?.url;

    // Evitar redirección/reload cuando falla el login explícitamente
    const isAuthLogin = requestUrl?.includes('/auth/login');

    if (status === 401 && !isAuthLogin) {
      // Solo forzar logout/redirección si no estamos manejando un error de login
      localStorage.removeItem('token');
      localStorage.removeItem('username');

      // Evitar recargar si ya estamos en la pantalla de login
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;