import api from '../api/axiosConfig';
import type { Talla } from '../types';

export const tallaService = {
  // Obtener todas las tallas
  getAllTallas: async (): Promise<Talla[]> => {
    const response = await api.get<Talla[]>('/tallas');
    return response.data;
  },

  // Obtener talla por ID
  getTallaById: async (id: number): Promise<Talla> => {
    const response = await api.get<Talla>(`/tallas/${id}`);
    return response.data;
  },

  // Crear talla
  createTalla: async (nombre: string): Promise<Talla> => {
    const response = await api.post<Talla>('/tallas', { nombre });
    return response.data;
  },

  // Actualizar talla
  updateTalla: async (id: number, nombre: string): Promise<Talla> => {
    const response = await api.put<Talla>(`/tallas/${id}`, { nombre });
    return response.data;
  },

  // Eliminar talla
  deleteTalla: async (id: number): Promise<void> => {
    await api.delete(`/tallas/${id}`);
  },
};
