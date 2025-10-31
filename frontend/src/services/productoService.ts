import api from '../api/axiosConfig';
import type { Producto, CreateProducto, UpdateProducto } from '../types';

export const productoService = {
  // Obtener todos los productos
  getAllProductos: async (): Promise<Producto[]> => {
    const response = await api.get<Producto[]>('/productos');
    return response.data;
  },

  // Obtener producto por ID
  getProductoById: async (id: number): Promise<Producto> => {
    const response = await api.get<Producto>(`/productos/${id}`);
    return response.data;
  },

  // Crear producto
  createProducto: async (producto: CreateProducto): Promise<Producto> => {
    const response = await api.post<Producto>('/productos', producto);
    return response.data;
  },

  // Actualizar producto
  updateProducto: async (producto: UpdateProducto): Promise<Producto> => {
    const response = await api.put<Producto>(`/productos/${producto.id}`, producto);
    return response.data;
  },

  // Eliminar producto
  deleteProducto: async (id: number): Promise<void> => {
    await api.delete(`/productos/${id}`);
  },

  // Filtrar productos por categoría
  getProductosByCategoria: async (categoriaId: number): Promise<Producto[]> => {
    const response = await api.get<Producto[]>(`/productos/categoria/${categoriaId}`);
    return response.data;
  },
};
