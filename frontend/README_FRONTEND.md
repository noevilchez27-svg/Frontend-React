# Frontend - Tienda de Ropa ApparelCo

Frontend desarrollado con **React + TypeScript + TailwindCSS** para una tienda de ropa ecommerce.

## 🚀 Características Implementadas

### 👤 Autenticación

- ✅ Login de administrador con JWT
- ✅ Protección de rutas administrativas
- ✅ Persistencia de sesión
- ✅ Cambio de contraseña desde ajustes

### 🛍️ Tienda (Usuarios)

- ✅ Catálogo de productos con imágenes
- ✅ Filtros por:
  - Categorías (Camisetas, Pantalones, Vestidos, etc.)
  - Tallas (S, M, L, XL, etc.)
  - Rango de precio (slider)
- ✅ Ordenamiento por precio y nombre
- ✅ Selector de talla por producto
- ✅ Botón "Realizar Pedido" para agregar al carrito
- ✅ Diseño responsive y moderno

### 🔧 Panel de Administración

- ✅ **Gestión de Prendas**:
  - Tabla con: Imagen, Nombre, Precio, Tallas Disponibles
  - Botones "Editar" y "Eliminar"
  - Búsqueda por nombre
  - Paginación (5 productos por página)
- ✅ **Formulario de Productos**:

  - Nombre de la prenda
  - Precio con formato de moneda
  - Selector de categoría
  - Checkboxes de tallas disponibles
  - Upload de imagen a Cloudinary
  - Preview de imagen
  - Validaciones completas

- ✅ **Ajustes**:
  - Cambio de contraseña del administrador
  - Información de la cuenta
  - Validaciones de seguridad

### 🎨 Diseño

- ✅ TailwindCSS para estilos
- ✅ Completamente responsive (mobile, tablet, desktop)
- ✅ Animaciones y transiciones suaves
- ✅ Iconos SVG personalizados
- ✅ Paleta de colores moderna (azul/gris)

## 📂 Estructura del Proyecto

```
src/
├── api/
│   └── axiosConfig.ts          # Configuración de Axios con JWT
├── services/
│   ├── authService.ts          # Login, registro, cambio de contraseña
│   ├── productoService.ts      # CRUD de productos
│   ├── categoriaService.ts     # Gestión de categorías
│   ├── tallaService.ts         # Gestión de tallas
│   └── uploadService.ts        # Upload de imágenes a Cloudinary
├── types/
│   └── index.ts                # Interfaces TypeScript
├── context/
│   ├── AuthContext.tsx         # Context de autenticación
│   └── CartContext.tsx         # Context del carrito de compras
├── components/
│   ├── Login.tsx               # Formulario de login
│   ├── Navbar.tsx              # Barra de navegación adaptativa
│   ├── ProtectedRoute.tsx      # HOC para rutas protegidas
│   └── ProductForm.tsx         # Formulario de productos con upload
├── pages/
│   ├── Home.tsx                # Página de inicio
│   ├── Shop.tsx                # Catálogo con filtros
│   ├── Admin.tsx               # Dashboard administrativo
│   └── Settings.tsx            # Configuración/Ajustes
└── App.tsx                     # Configuración de rutas
```

## 🛠️ Instalación y Uso

### 1. Instalar dependencias

```bash
cd frontend
npm install
```

### 2. Configurar la API

La aplicación está configurada para conectarse a:

```
https://localhost:5001/api
```

Asegúrate de que el backend esté corriendo en ese puerto.

### 3. Iniciar el servidor de desarrollo

```bash
npm run dev
```

El frontend estará disponible en: `http://localhost:5173`

### 4. Credenciales de prueba

- **Usuario**: admin
- **Contraseña**: password123

## 📱 Rutas Disponibles

### Públicas

- `/` - Página de inicio
- `/shop` - Catálogo de productos con filtros
- `/login` - Inicio de sesión de administrador

### Protegidas (requieren autenticación)

- `/admin` - Gestión de prendas
- `/admin/settings` - Ajustes de cuenta

## 🔌 Integración con la API

### Endpoints utilizados

#### Autenticación

- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/register` - Registrar admin
- `GET /api/auth/test-auth` - Verificar token
- `POST /api/auth/change-password` - Cambiar contraseña

#### Productos

- `GET /api/productos` - Listar todos
- `GET /api/productos/{id}` - Obtener por ID
- `POST /api/productos` - Crear producto
- `PUT /api/productos/{id}` - Actualizar producto
- `DELETE /api/productos/{id}` - Eliminar producto

#### Categorías

- `GET /api/categorias` - Listar todas
- `POST /api/categorias` - Crear categoría
- `PUT /api/categorias/{id}` - Actualizar
- `DELETE /api/categorias/{id}` - Eliminar

#### Tallas

- `GET /api/tallas` - Listar todas
- `POST /api/tallas` - Crear talla
- `PUT /api/tallas/{id}` - Actualizar
- `DELETE /api/tallas/{id}` - Eliminar

#### Cloudinary

- `POST /api/upload/image` - Subir imagen
- `DELETE /api/upload/image/{publicId}` - Eliminar imagen

## 🎯 Características Técnicas

### Gestión de Estado

- **AuthContext**: Maneja autenticación y sesión del usuario
- **CartContext**: Gestiona el carrito de compras (con localStorage)

### Interceptores HTTP

- Inyección automática del token JWT en headers
- Redirección automática al login si el token expira (401)

### Validaciones

- Formularios con validación en tiempo real
- Mensajes de error descriptivos
- Validación de tipos de archivo para imágenes
- Tamaño máximo de imagen: 5MB

### Optimizaciones

- Lazy loading de imágenes
- Debounce en búsquedas
- Caché del carrito en localStorage
- Paginación en tablas grandes

## 🎨 Guía de Colores

```css
/* Primarios */
Azul: #2563eb (blue-600)
Azul Hover: #1d4ed8 (blue-700)

/* Neutros */
Gris Claro: #f9fafb (gray-50)
Gris: #6b7280 (gray-500)
Gris Oscuro: #111827 (gray-900)

/* Estados */
Error: #ef4444 (red-500)
Éxito: #10b981 (green-500)
Warning: #f59e0b (amber-500)
```

## 📦 Dependencias Principales

```json
{
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^7.1.3",
    "axios": "^1.7.9"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.4",
    "typescript": "~5.6.2",
    "vite": "^6.0.5",
    "tailwindcss": "^3.4.17"
  }
}
```

## 🚧 Próximas Mejoras

- [ ] Página de carrito de compras completa
- [ ] Checkout y procesamiento de pagos
- [ ] Gestión de órdenes
- [ ] Sistema de notificaciones
- [ ] Dashboard con estadísticas
- [ ] Multi-idioma
- [ ] Modo oscuro
- [ ] PWA (Progressive Web App)

## 🐛 Solución de Problemas

### Error de CORS

Si recibes errores de CORS, asegúrate de que el backend tenga configurado:

```csharp
app.UseCors(policy => policy
    .WithOrigins("http://localhost:5173", "https://localhost:5173")
    .AllowAnyMethod()
    .AllowAnyHeader()
);
```

### Error de certificado SSL

En desarrollo, puedes desactivar la verificación SSL (solo desarrollo):

```typescript
// En axiosConfig.ts (solo para desarrollo)
const api = axios.create({
  baseURL: "https://localhost:5001/api",
  httpsAgent: new https.Agent({ rejectUnauthorized: false }),
});
```

### Problemas con Cloudinary

1. Verifica que las credenciales en `appsettings.json` sean correctas
2. Asegúrate de que el tamaño de la imagen no supere 5MB
3. Formatos soportados: JPG, JPEG, PNG, GIF, WebP

## 📄 Licencia

Este proyecto es parte de un sistema de ecommerce educativo.

## 👨‍💻 Desarrollo

Desarrollado con ❤️ usando React + TypeScript + TailwindCSS
