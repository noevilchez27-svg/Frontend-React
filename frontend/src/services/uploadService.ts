import api from '../api/axiosConfig';
import type { CloudinaryUploadResponse } from '../types';

export const uploadService = {
  // Subir imagen a Cloudinary
  uploadImage: async (file: File): Promise<CloudinaryUploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post<CloudinaryUploadResponse>(
      '/upload/image',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    return response.data;
  },

  // Eliminar imagen de Cloudinary
  deleteImage: async (publicId: string): Promise<void> => {
    await api.delete(`/upload/image/${publicId}`);
  },
};
