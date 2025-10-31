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

export interface ChangePasswordRequest {
    currentPassword: string;
    newPassword: string;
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
    imagenUrl: string;
    categoriaId: number;
    categoriaNombre: string;
    tallas: Talla[];
}

export interface CreateProducto {
    nombre: string;
    precio: number;
    imagenUrl: string;
    categoriaId: number;
    tallaIds: number[];
}

export interface UpdateProducto {
    id: number;
    nombre: string;
    precio: number;
    imagenUrl: string;
    categoriaId: number;
    tallaIds: number[];
}

// Carrito
export interface CartItem {
    producto: Producto;
    talla: Talla;
    cantidad: number;
}
