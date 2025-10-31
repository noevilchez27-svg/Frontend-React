import api from '../api/axiosConfig';
import type { Categoria } from '../types';

export const categoriaService = {
  // Obtener todas las categorías
  getAllCategorias: async (): Promise<Categoria[]> => {
    const response = await api.get<Categoria[]>('/categorias');
    return response.data;
  },

  // Obtener categoría por ID
  getCategoriaById: async (id: number): Promise<Categoria> => {
    const response = await api.get<Categoria>(`/categorias/${id}`);
    return response.data;
  },

  // Crear categoría
  createCategoria: async (nombre: string): Promise<Categoria> => {
    const response = await api.post<Categoria>('/categorias', { nombre });
    return response.data;
  },

  // Actualizar categoría
  updateCategoria: async (id: number, nombre: string): Promise<Categoria> => {
    const response = await api.put<Categoria>(`/categorias/${id}`, { nombre });
    return response.data;
  },

  // Eliminar categoría
  deleteCategoria: async (id: number): Promise<void> => {
    await api.delete(`/categorias/${id}`);
  },
};
