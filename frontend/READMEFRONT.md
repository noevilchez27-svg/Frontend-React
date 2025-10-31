# Frontend React - Tienda Ropa Ecommerce

## ?? Guía de Integración con la API

Este documento contiene toda la información necesaria para desarrollar el frontend de la tienda de ropa usando **React + TypeScript** con la API ya configurada.

---

## ?? Configuración de la API

### URL Base de la API
```typescript
const API_BASE_URL = 'https://localhost:5001/api';
// o en producción: 'https://tu-dominio.com/api'
```

### CORS
La API ya está configurada para aceptar peticiones desde:
- `http://localhost:5173` (Vite)
- `https://localhost:5173`

---

## ?? Autenticación JWT

La API utiliza **JSON Web Tokens (JWT)** para autenticación. Todos los endpoints protegidos requieren un token válido.

### Flujo de Autenticación

1. **Login**: POST `/api/auth/login` ? Retorna token JWT
2. **Incluir token en requests**: Header `Authorization: Bearer {token}`
3. **Token expira en**: 60 minutos (configurable)

### Endpoints de Autenticación

#### 1. Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "password123"
}
```

**Respuesta:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "username": "admin",
  "expiresAt": "2025-01-30T15:30:00Z"
}
```

#### 2. Registro (Solo para crear admins)
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "newadmin",
  "password": "password123"
}
```

**Respuesta:**
```json
{
  "message": "Administrador registrado exitosamente",
  "username": "newadmin"
}
```

#### 3. Test de Autenticación
```http
GET /api/auth/test-auth
Authorization: Bearer {token}
```

---

## ??? Integración con Cloudinary (Gestión de Imágenes)

### ¿Qué es Cloudinary?
Cloudinary es un servicio en la nube para gestionar imágenes y videos. Te permite:
- Subir imágenes
- Almacenarlas en la nube
- Optimizarlas automáticamente
- Transformarlas (resize, crop, etc.)

### Configuración Inicial

#### 1. Crear cuenta en Cloudinary
1. Regístrate en [Cloudinary](https://cloudinary.com/)
2. Obtén tus credenciales del dashboard:
   - **Cloud Name**
   - **API Key**
   - **API Secret**
3. Configúralas en `appsettings.json` del backend

### Endpoints de Cloudinary

#### Subir Imagen
```http
POST /api/upload/image
Content-Type: multipart/form-data

FormData: {
  file: [archivo de imagen]
}
```

**Respuesta:**
```json
{
  "url": "https://res.cloudinary.com/your-cloud/image/upload/v1234567890/tienda-ropa/productos/abc123.jpg",
  "publicId": "tienda-ropa/productos/abc123"
}
```

**Validaciones:**
- Formatos permitidos: JPG, JPEG, PNG, GIF, WebP
- Tamaño máximo: 5MB

#### Eliminar Imagen
```http
DELETE /api/upload/image/{publicId}
Authorization: Bearer {token}
```

Ejemplo: `/api/upload/image/tienda-ropa/productos/abc123`

---

## ??? Estructura de Datos (DTOs)

### Autenticación

#### LoginRequest
```typescript
interface LoginRequest {
  username: string;
  password: string;
}
```

#### LoginResponse
```typescript
interface LoginResponse {
  token: string;
  username: string;
  expiresAt: string; // ISO 8601 date
}
```

#### RegisterAdmin
```typescript
interface RegisterAdmin {
  username: string;
  password: string; // Mínimo 6 caracteres
}
```

### Cloudinary

#### CloudinaryUploadResponse
```typescript
interface CloudinaryUploadResponse {
  url: string;
  publicId: string;
}
```

### Productos

#### Producto
```typescript
interface Producto {
  id: number;
  nombre: string;
  precio: number;
  imagenUrl: string | null;  // URL de Cloudinary
  categoriaNombre: string;
categoriaId: number;
  tallas: Talla[];
}
```

#### Talla
```typescript
interface Talla {
  id: number;
  nombre: string;
}
```

#### Categoria
```typescript
interface Categoria {
  id: number;
  nombre: string;
}
```

#### CreateProducto
```typescript
interface CreateProducto {
  nombre: string;
  precio: number;
  imagenUrl?: string;  // URL desde Cloudinary
  categoriaId: number;
  tallaIds: number[];
}
```

#### UpdateProducto
```typescript
interface UpdateProducto {
  id: number;
  nombre: string;
  precio: number;
  imagenUrl?: string;  // URL desde Cloudinary
  categoriaId: number;
  tallaIds: number[];
}
```

---

## ?? Ejemplos de Código React + TypeScript

### 1. Configuración de Axios con JWT

**api/axiosConfig.ts**
```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: 'https://localhost:5001/api',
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
    if (error.response) {
      // Error 401: Token inválido o expirado
      if (error.response.status === 401) {
        localStorage.removeItem('token');
    localStorage.removeItem('username');
        window.location.href = '/login';
      }
      console.error('Error de respuesta:', error.response.data);
    } else if (error.request) {
      console.error('Error de red:', error.request);
    }
return Promise.reject(error);
  }
);

export default api;
```

---

### 2. Types Completos

**types/index.ts**
```typescript
// Autenticación
export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  username: string;
  expiresAt: string;
}

export interface RegisterAdmin {
  username: string;
  password: string;
}

// Cloudinary
export interface CloudinaryUploadResponse {
  url: string;
  publicId: string;
}

// Entidades
export interface Talla {
  id: number;
  nombre: string;
}

export interface Categoria {
  id: number;
  nombre: string;
}

export interface Producto {
  id: number;
  nombre: string;
  precio: number;
  imagenUrl: string | null;
  categoriaNombre: string;
  categoriaId: number;
  tallas: Talla[];
}

export interface CreateProducto {
  nombre: string;
  precio: number;
  imagenUrl?: string;
  categoriaId: number;
  tallaIds: number[];
}

export interface UpdateProducto {
  id: number;
  nombre: string;
  precio: number;
  imagenUrl?: string;
  categoriaId: number;
  tallaIds: number[];
}
```

---

### 3. Servicio de Autenticación

**services/authService.ts**
```typescript
import api from '../api/axiosConfig';
import type { LoginRequest, LoginResponse, RegisterAdmin } from '../types';

export const authService = {
  // Login
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
const response = await api.post<LoginResponse>('/auth/login', credentials);
    
    // Guardar token en localStorage
 localStorage.setItem('token', response.data.token);
    localStorage.setItem('username', response.data.username);
    localStorage.setItem('expiresAt', response.data.expiresAt);
    
    return response.data;
  },

  // Register Admin
  register: async (data: RegisterAdmin): Promise<void> => {
    await api.post('/auth/register', data);
  },

  // Logout
  logout: (): void => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('expiresAt');
  },

  // Check if logged in
  isAuthenticated: (): boolean => {
    const token = localStorage.getItem('token');
    const expiresAt = localStorage.getItem('expiresAt');
 
    if (!token || !expiresAt) return false;
    
    // Verificar si el token ha expirado
    return new Date(expiresAt) > new Date();
  },

  // Get current user
  getCurrentUser: (): string | null => {
    return localStorage.getItem('username');
  },

  // Get token
  getToken: (): string | null => {
    return localStorage.getItem('token');
  },
};
```

---

### 4. Servicio de Upload (Cloudinary)

**services/uploadService.ts**
```typescript
import api from '../api/axiosConfig';
import type { CloudinaryUploadResponse } from '../types';

export const uploadService = {
  // Subir imagen a Cloudinary
  uploadImage: async (file: File): Promise<CloudinaryUploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post<CloudinaryUploadResponse>('/upload/image', formData, {
  headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  },

  // Eliminar imagen (requiere autenticación)
  deleteImage: async (publicId: string): Promise<void> => {
    // Encodear el publicId porque puede contener barras
  const encodedPublicId = encodeURIComponent(publicId);
    await api.delete(`/upload/image/${encodedPublicId}`);
  },
};
```

---

### 5. Context de Autenticación

**context/AuthContext.tsx**
```typescript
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
    // Verificar autenticación al cargar
    const checkAuth = () => {
      const isAuth = authService.isAuthenticated();
      setIsAuthenticated(isAuth);
      
      if (isAuth) {
        setUsername(authService.getCurrentUser());
      }
      
 setLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (credentials: LoginRequest): Promise<void> => {
    try {
      const response = await authService.login(credentials);
      setIsAuthenticated(true);
setUsername(response.username);
    } catch (error) {
      setIsAuthenticated(false);
      setUsername(null);
      throw error;
    }
  };

  const logout = (): void => {
    authService.logout();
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
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
```

---

### 6. Componente de Login

**components/Login.tsx**
```typescript
import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login: React.FC = () => {
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login({ username, password });
      navigate('/admin'); // Redirigir al panel de administración
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2>Login Administrador</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Usuario:</label>
    <input
      type="text"
     value={username}
   onChange={(e) => setUsername(e.target.value)}
  required
 placeholder="admin"
  />
          </div>

 <div className="form-group">
            <label>Contraseña:</label>
 <input
       type="password"
              value={password}
   onChange={(e) => setPassword(e.target.value)}
        required
        placeholder="••••••••"
            />
  </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" disabled={loading}>
        {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
    </button>
  </form>
      </div>
    </div>
  );
};

export default Login;
```

---

### 7. Componente Protected Route

**components/ProtectedRoute.tsx**
```typescript
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
  return <div>Cargando...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
```

---

### 8. Componente ImageUploader con Cloudinary

**components/ImageUploader.tsx**
```typescript
import { useState, ChangeEvent } from 'react';
import { uploadService } from '../services/uploadService';

interface ImageUploaderProps {
  onImageUploaded: (imageUrl: string, publicId: string) => void;
  currentImage?: string | null;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUploaded, currentImage }) => {
  const [uploading, setUploading] = useState<boolean>(false);
  const [preview, setPreview] = useState<string | null>(currentImage || null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validar tipo de archivo
    if (!file.type.startsWith('image/')) {
      setError('Por favor selecciona una imagen válida');
      return;
    }

    // Validar tamaño (máximo 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('La imagen no debe superar los 5MB');
      return;
    }

 // Mostrar preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Subir a Cloudinary
    try {
      setUploading(true);
      setError(null);
      const response = await uploadService.uploadImage(file);
      onImageUploaded(response.url, response.publicId);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al subir la imagen');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="image-uploader">
      <label htmlFor="image-upload" className="upload-label">
    {uploading ? (
          <div className="uploading">
          <div className="spinner"></div>
            Subiendo imagen...
          </div>
        ) : (
          <div className="upload-prompt">
     {preview ? (
        <img src={preview} alt="Preview" className="preview-image" />
 ) : (
          <div className="upload-icon">
                ?? <br /> Haz clic para subir una imagen
        </div>
 )}
          </div>
        )}
      </label>
      <input
      id="image-upload"
        type="file"
        accept="image/*"
 onChange={handleFileChange}
        disabled={uploading}
        style={{ display: 'none' }}
      />
      {error && <div className="error-message">{error}</div>}
      {preview && !uploading && (
        <button 
          type="button" 
          onClick={() => {
     setPreview(null);
          setError(null);
}}
     className="clear-button"
        >
          Cambiar imagen
</button>
      )}
    </div>
  );
};

export default ImageUploader;
```

---

### 9. Formulario de Producto con Cloudinary y Auth

**components/ProductForm.tsx**
```typescript
import { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { productoService } from '../services/productoService';
import { categoriaService } from '../services/categoriaService';
import { tallaService } from '../services/tallaService';
import ImageUploader from './ImageUploader';
import type { Categoria, Talla, CreateProducto } from '../types';

interface ProductFormProps {
  onSuccess?: () => void;
}

const ProductForm: React.FC<ProductFormProps> = ({ onSuccess }) => {
  const [formData, setFormData] = useState<CreateProducto>({
    nombre: '',
    precio: 0,
    imagenUrl: '',
    categoriaId: 0,
    tallaIds: [],
  });
  const [imagenPublicId, setImagenPublicId] = useState<string>('');
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [tallas, setTallas] = useState<Talla[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

useEffect(() => {
    fetchCategorias();
    fetchTallas();
  }, []);

  const fetchCategorias = async (): Promise<void> => {
    const data = await categoriaService.getAllCategorias();
    setCategorias(data);
  };

const fetchTallas = async (): Promise<void> => {
    const data = await tallaService.getAllTallas();
    setTallas(data);
  };

  const handleImageUploaded = (imageUrl: string, publicId: string): void => {
    setFormData((prev) => ({ ...prev, imagenUrl: imageUrl }));
    setImagenPublicId(publicId);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();

    if (!formData.imagenUrl) {
      alert('Por favor sube una imagen del producto');
  return;
    }

    if (formData.tallaIds.length === 0) {
      alert('Selecciona al menos una talla');
      return;
    }

    try {
      setLoading(true);
      await productoService.createProducto(formData);
      alert('Producto creado exitosamente');
      onSuccess?.();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error al crear el producto');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>): void => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'precio' ? parseFloat(value) : name === 'categoriaId' ? parseInt(value) : value,
    }));
  };

  const handleTallaToggle = (tallaId: number): void => {
  setFormData((prev) => ({
  ...prev,
      tallaIds: prev.tallaIds.includes(tallaId)
        ? prev.tallaIds.filter((id) => id !== tallaId)
    : [...prev.tallaIds, tallaId],
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="product-form">
    <h2>Crear Nuevo Producto</h2>

      <div className="form-group">
     <label>Imagen del Producto:</label>
  <ImageUploader 
          onImageUploaded={handleImageUploaded}
          currentImage={formData.imagenUrl}
        />
      </div>

      <div className="form-group">
      <label>Nombre:</label>
        <input
          type="text"
 name="nombre"
          value={formData.nombre}
          onChange={handleInputChange}
          required
 />
      </div>

      <div className="form-group">
        <label>Precio:</label>
        <input
    type="number"
    name="precio"
          step="0.01"
          value={formData.precio}
          onChange={handleInputChange}
          required
     />
      </div>

      <div className="form-group">
        <label>Categoría:</label>
  <select
          name="categoriaId"
        value={formData.categoriaId}
    onChange={handleInputChange}
   required
        >
      <option value="">Selecciona una categoría</option>
     {categorias.map((cat) => (
    <option key={cat.id} value={cat.id}>
     {cat.nombre}
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
   <label>Tallas disponibles:</label>
        <div className="tallas-checkboxes">
          {tallas.map((talla) => (
      <label key={talla.id} className="checkbox-label">
    <input
       type="checkbox"
            checked={formData.tallaIds.includes(talla.id)}
            onChange={() => handleTallaToggle(talla.id)}
  />
      {talla.nombre}
   </label>
          ))}
  </div>
      </div>

      <button type="submit" disabled={loading}>
        {loading ? 'Creando...' : 'Crear Producto'}
      </button>
    </form>
  );
};

export default ProductForm;
```

---

### 10. App.tsx con Rutas Protegidas

**App.tsx**
```typescript
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './components/Login';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductPage from './pages/ProductPage';
import Admin from './pages/Admin';
import Navbar from './components/Navbar';

function App() {
  return (
 <AuthProvider>
      <CartProvider>
   <BrowserRouter>
      <Navbar />
          <Routes>
   <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
      <Route path="/producto/:id" element={<ProductPage />} />
            <Route path="/login" element={<Login />} />
     <Route 
        path="/admin" 
        element={
        <ProtectedRoute>
      <Admin />
      </ProtectedRoute>
              } 
            />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
```

---

## ?? Configuración del Proyecto

### 1. Crear proyecto con Vite
```bash
npm create vite@latest tienda-ropa-frontend -- --template react-ts
cd tienda-ropa-frontend
npm install
```

### 2. Instalar dependencias
```bash
npm install axios react-router-dom
npm install -D @types/react-router-dom
```

### 3. Estructura de carpetas
```
src/
??? api/
?   ??? axiosConfig.ts       ? Configuración de Axios con JWT
??? services/
?   ??? authService.ts              ? Login, Register, Logout
?   ??? uploadService.ts      ? Subir imágenes a Cloudinary
?   ??? productoService.ts
?   ??? categoriaService.ts
?   ??? tallaService.ts
??? types/
?   ??? index.ts  ? Todas las interfaces
??? components/
?   ??? Login.tsx     ? Formulario de login
?   ??? ProtectedRoute.tsx          ? HOC para rutas protegidas
?   ??? ImageUploader.tsx           ? Subir imágenes
???? ProductList.tsx
?   ??? ProductDetail.tsx
?   ??? ProductForm.tsx        ? Con Cloudinary
?   ??? CategoryFilter.tsx
?   ??? Cart.tsx
?   ??? Navbar.tsx
??? context/
?   ??? AuthContext.tsx  ? Manejo de autenticación
?   ??? CartContext.tsx
??? pages/
?   ??? Home.tsx
?   ??? Shop.tsx
?   ??? ProductPage.tsx
?   ??? Admin.tsx          ? Panel protegido
?   ??? Login.tsx
??? App.tsx
??? main.tsx
```

---

## ?? Endpoints Completos de la API

### Autenticación
| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/auth/login` | Login de administrador | No |
| `POST` | `/api/auth/register` | Registrar administrador | No |
| `GET` | `/api/auth/test-auth` | Probar autenticación | Sí |

### Upload (Cloudinary)
| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/upload/image` | Subir imagen | No |
| `DELETE` | `/api/upload/image/{publicId}` | Eliminar imagen | Sí |

### Productos
| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/productos` | Listar productos | No |
| `GET` | `/api/productos/{id}` | Obtener producto | No |
| `GET` | `/api/productos/categoria/{categoriaId}` | Filtrar por categoría | No |
| `POST` | `/api/productos` | Crear producto | Sí |
| `PUT` | `/api/productos/{id}` | Actualizar producto | Sí |
| `DELETE` | `/api/productos/{id}` | Eliminar producto | Sí |

### Categorías
| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/categorias` | Listar categorías | No |
| `GET` | `/api/categorias/{id}` | Obtener categoría | No |
| `POST` | `/api/categorias` | Crear categoría | Sí |
| `PUT` | `/api/categorias/{id}` | Actualizar categoría | Sí |
| `DELETE` | `/api/categorias/{id}` | Eliminar categoría | Sí |

### Tallas
| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/tallas` | Listar tallas | No |
| `GET` | `/api/tallas/{id}` | Obtener talla | No |
| `POST` | `/api/tallas` | Crear talla | Sí |
| `PUT` | `/api/tallas/{id}` | Actualizar talla | Sí |
| `DELETE` | `/api/tallas/{id}` | Eliminar talla | Sí |

---

## ?? Seguridad y Mejores Prácticas

### 1. Almacenamiento del Token
```typescript
// ? Correcto - localStorage para SPAs
localStorage.setItem('token', token);

// ? Evitar - cookies sin httpOnly en SPAs básicas
// Solo usar cookies con httpOnly en apps con SSR
```

### 2. Expiración del Token
```typescript
// Verificar expiración antes de hacer requests
const isTokenValid = (): boolean => {
  const expiresAt = localStorage.getItem('expiresAt');
  if (!expiresAt) return false;
  return new Date(expiresAt) > new Date();
};
```

### 3. Refresh del Token (Opcional - Mejora futura)
```typescript
// Implementar refresh token para no perder sesión
// POST /api/auth/refresh-token
```

### 4. HTTPS en Producción
- ? Siempre usar HTTPS en producción
- ? No exponer secretos en el código
- ? Usar variables de entorno

### 5. Validación de Imágenes
```typescript
const validateImage = (file: File): boolean => {
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  const maxSize = 5 * 1024 * 1024; // 5MB

  if (!validTypes.includes(file.type)) {
    throw new Error('Tipo de archivo no válido');
  }

  if (file.size > maxSize) {
    throw new Error('Archivo demasiado grande');
  }

  return true;
};
```

---

## ?? Optimización de Imágenes con Cloudinary

### Transformaciones en URL

Cloudinary permite transformar imágenes directamente en la URL:

```typescript
// Función helper para optimizar imágenes
export const getOptimizedImageUrl = (url: string | null, options?: {
  width?: number;
  height?: number;
  quality?: string;
}): string => {
  if (!url || !url.includes('cloudinary.com')) {
    return url || 'https://via.placeholder.com/300';
  }

  const { width = 400, height = 400, quality = 'auto' } = options || {};
  
  // Transformación: /upload/ ? /upload/w_400,h_400,c_fill,q_auto,f_auto/
  const transformation = `w_${width},h_${height},c_fill,q_${quality},f_auto`;
  return url.replace('/upload/', `/upload/${transformation}/`);
};

// Uso
<img 
  src={getOptimizedImageUrl(producto.imagenUrl, { width: 300, height: 300 })} 
  alt={producto.nombre}
  loading="lazy"
/>
```

### Transformaciones Comunes

```typescript
// Thumbnail cuadrado
getOptimizedImageUrl(url, { width: 150, height: 150 })

// Banner grande
getOptimizedImageUrl(url, { width: 1200, height: 400 })

// Lista de productos
getOptimizedImageUrl(url, { width: 300, height: 300 })

// Detalle de producto
getOptimizedImageUrl(url, { width: 800, height: 800 })
```

---

## ?? Recursos Útiles

- **React**: https://react.dev
- **TypeScript**: https://www.typescriptlang.org
- **Vite**: https://vitejs.dev
- **Axios**: https://axios-http.com
- **React Router**: https://reactrouter.com
- **Cloudinary**: https://cloudinary.com/documentation
- **JWT**: https://jwt.io
- **Swagger UI**: https://localhost:5001/swagger

---

## ?? Checklist de Implementación

### Backend (Ya completado ?)
- [x] JWT Authentication configurado
- [x] Cloudinary integrado
- [x] Endpoints protegidos con [Authorize]
- [x] Upload de imágenes funcionando
- [x] CORS configurado para React

### Frontend (Por implementar)
- [ ] Configurar Axios con interceptores JWT
- [ ] Crear AuthContext y AuthService
- [ ] Implementar Login component
- [ ] Crear ProtectedRoute component
- [ ] Implementar ImageUploader con Cloudinary
- [ ] Adaptar ProductForm para usar Cloudinary
- [ ] Configurar rutas protegidas en App.tsx
- [ ] Agregar manejo de errores 401
- [ ] Implementar logout functionality
- [ ] Optimizar carga de imágenes

---

## ?? Solución de Problemas Comunes

### 1. Error 401 en requests
```typescript
// Verificar que el token esté en localStorage
console.log('Token:', localStorage.getItem('token'));

// Verificar que el interceptor esté funcionando
// Ver en Network tab del navegador el header Authorization
```

### 2. CORS Error
```typescript
// Verificar que la API permita el origen correcto
// Backend debe tener: WithOrigins("http://localhost:5173")
```

### 3. Token Expirado
```typescript
// Implementar renovación automática o redirigir al login
if (error.response?.status === 401) {
  authService.logout();
  navigate('/login');
}
```

### 4. Imagen no se sube
```typescript
// Verificar formato y tamaño
console.log('File type:', file.type);
console.log('File size:', file.size / 1024 / 1024, 'MB');
