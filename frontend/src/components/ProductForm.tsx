import { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { productoService } from '../services/productoService';
import { categoriaService } from '../services/categoriaService';
import { tallaService } from '../services/tallaService';
import { uploadService } from '../services/uploadService';
import type { Categoria, Talla, Producto, CreateProducto, UpdateProducto } from '../types';
import { toast } from 'react-toastify';

interface ProductFormProps {
    producto?: Producto | null;
    onSuccess?: () => void;
}

const ProductForm: React.FC<ProductFormProps> = ({ producto, onSuccess }) => {
    const [nombre, setNombre] = useState<string>('');
    const [precio, setPrecio] = useState<string>('');
    const [categoriaId, setCategoriaId] = useState<number>(0);
    const [tallaIds, setTallaIds] = useState<number[]>([]);
    const [imagenUrl, setImagenUrl] = useState<string>('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string>('');

    const [categorias, setCategorias] = useState<Categoria[]>([]);
    const [tallas, setTallas] = useState<Talla[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [uploading, setUploading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');

    useEffect(() => {
        fetchData();

        if (producto) {
            setNombre(producto.nombre);
            setPrecio(producto.precio.toString());
            setCategoriaId(producto.categoriaId);
            setTallaIds(producto.tallas.map(t => t.id));
            setImagenUrl(producto.imagenUrl);
            setImagePreview(producto.imagenUrl);
        }
    }, [producto]);

    const fetchData = async (): Promise<void> => {
        try {
            const [categoriasData, tallasData] = await Promise.all([
                categoriaService.getAllCategorias(),
                tallaService.getAllTallas(),
            ]);

            setCategorias(categoriasData);
            setTallas(tallasData);

            if (categoriasData.length > 0 && !producto) {
                setCategoriaId(categoriasData[0].id);
            }
        } catch (err) {
            console.error('Error al cargar datos:', err);
        }
    };

    const handleImageChange = (e: ChangeEvent<HTMLInputElement>): void => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validar tipo de archivo
        if (!file.type.startsWith('image/')) {
            setError('Por favor selecciona un archivo de imagen válido');
            return;
        }

        // Validar tamaño (máximo 5MB)
        if (file.size > 5 * 1024 * 1024) {
            setError('La imagen no debe superar los 5MB');
            return;
        }

        setImageFile(file);
        setError('');

        // Preview
        const reader = new FileReader();
        reader.onloadend = () => {
            setImagePreview(reader.result as string);
        };
        reader.readAsDataURL(file);
    };

    const handleUploadImage = async (): Promise<string> => {
        if (!imageFile) {
            return imagenUrl;
        }

        try {
            setUploading(true);
            const response = await uploadService.uploadImage(imageFile);
            return response.url;
        } catch (err) {
            throw new Error('Error al subir la imagen');
        } finally {
            setUploading(false);
        }
    };

    const handleTallaToggle = (id: number): void => {
        setTallaIds((prev) =>
            prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
        );
    };

    // Filtrar tallas según la categoría seleccionada
    const getTallasDisponibles = (): Talla[] => {
        if (categoriaId === 0) return tallas;

        const categoriaSeleccionada = categorias.find(c => c.id === categoriaId);
        if (!categoriaSeleccionada) return tallas;

        const nombreCategoria = categoriaSeleccionada.nombre.toLowerCase();

        // Si es Niños, solo mostrar tallas de niños (4, 6, 8, 10, 12)
        if (nombreCategoria === 'niños') {
            return tallas.filter(t => ['4', '6', '8', '10', '12'].includes(t.nombre));
        }

        // Si es Novedades, mostrar todas las tallas
        if (nombreCategoria === 'novedades') {
            return tallas;
        }

        // Si es Hombre o Mujer, solo mostrar tallas generales (XS, S, M, L, XL, XXL)
        if (nombreCategoria === 'hombre' || nombreCategoria === 'mujer') {
            return tallas.filter(t => ['XS', 'S', 'M', 'L', 'XL', 'XXL'].includes(t.nombre.toUpperCase()));
        }

        return tallas;
    };

    // Separar tallas para mostrar organizadas
    const tallasDisponibles = getTallasDisponibles();
    const tallasGenerales = tallasDisponibles.filter(t =>
        ['XS', 'S', 'M', 'L', 'XL', 'XXL'].includes(t.nombre.toUpperCase())
    );
    const tallasNinos = tallasDisponibles.filter(t =>
        ['4', '6', '8', '10', '12'].includes(t.nombre)
    );

    const handleSubmit = async (e: FormEvent): Promise<void> => {
        e.preventDefault();
        setError('');

        // Validaciones
        if (!nombre.trim()) {
            setError('El nombre es requerido');
            toast.error('El nombre es requerido', {
                position: "top-right",
                autoClose: 3000,
            });
            return;
        }

        if (!precio || Number(precio) <= 0) {
            setError('El precio debe ser mayor a 0');
            toast.error('El precio debe ser mayor a 0', {
                position: "top-right",
                autoClose: 3000,
            });
            return;
        }

        if (!categoriaId) {
            setError('Selecciona una categoría');
            toast.error('Selecciona una categoría', {
                position: "top-right",
                autoClose: 3000,
            });
            return;
        }

        if (tallaIds.length === 0) {
            setError('Selecciona al menos una talla');
            toast.error('Selecciona al menos una talla', {
                position: "top-right",
                autoClose: 3000,
            });
            return;
        }

        if (!producto && !imageFile) {
            setError('Selecciona una imagen');
            toast.error('Selecciona una imagen', {
                position: "top-right",
                autoClose: 3000,
            });
            return;
        }

        try {
            setLoading(true);

            // Upload de imagen si hay una nueva
            const finalImageUrl = await handleUploadImage();

            if (producto) {
                // Actualizar producto
                const updateData: UpdateProducto = {
                    id: producto.id,
                    nombre: nombre.trim(),
                    precio: Number(precio),
                    imagenUrl: finalImageUrl,
                    categoriaId,
                    tallaIds,
                };

                await productoService.updateProducto(updateData);
                toast.success('Producto actualizado exitosamente', {
                    position: "top-right",
                    autoClose: 3000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                });
            } else {
                // Crear producto
                const createData: CreateProducto = {
                    nombre: nombre.trim(),
                    precio: Number(precio),
                    imagenUrl: finalImageUrl,
                    categoriaId,
                    tallaIds,
                };

                await productoService.createProducto(createData);
                toast.success('Producto creado exitosamente', {
                    position: "top-right",
                    autoClose: 3000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                });
            }

            if (onSuccess) {
                onSuccess();
            }
        } catch (err: any) {
            console.error('Error al guardar producto:', err);
            const errorMessage = err.response?.data?.message || 'Error al guardar el producto';
            setError(errorMessage);
            toast.error(errorMessage, {
                position: "top-right",
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white rounded-lg shadow-md p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
                {producto ? 'Editar Prenda' : 'Añadir Nueva Prenda'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Nombre */}
                <div>
                    <label htmlFor="nombre" className="block text-sm font-medium text-gray-700 mb-2">
                        Nombre de la prenda <span className="text-red-500">*</span>
                    </label>
                    <input
                        id="nombre"
                        type="text"
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        placeholder="Ej: Camiseta Básica de Algodón"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                </div>

                {/* Precio */}
                <div>
                    <label htmlFor="precio" className="block text-sm font-medium text-gray-700 mb-2">
                        Precio <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                        <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                        <input
                            id="precio"
                            type="number"
                            step="0.01"
                            min="0"
                            value={precio}
                            onChange={(e) => setPrecio(e.target.value)}
                            placeholder="29.99"
                            className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>
                </div>

                {/* Categoría */}
                <div>
                    <label htmlFor="categoria" className="block text-sm font-medium text-gray-700 mb-2">
                        Categoría <span className="text-red-500">*</span>
                    </label>
                    <select
                        id="categoria"
                        value={categoriaId}
                        onChange={(e) => setCategoriaId(Number(e.target.value))}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                    >
                        <option value={0}>Selecciona una categoría</option>
                        {categorias.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                                {cat.nombre}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Tallas Disponibles */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                        Tallas Disponibles <span className="text-red-500">*</span>
                    </label>

                    {categoriaId === 0 ? (
                        <p className="text-sm text-gray-500 italic">Selecciona primero una categoría</p>
                    ) : (
                        <div className="space-y-4">
                            {/* Tallas Generales */}
                            {tallasGenerales.length > 0 && (
                                <div>
                                    <h4 className="text-xs font-semibold text-gray-600 uppercase mb-2">General</h4>
                                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                                        {tallasGenerales.map((talla) => (
                                            <label
                                                key={talla.id}
                                                className={`flex items-center justify-center px-3 py-2 border-2 rounded-lg cursor-pointer transition-all ${tallaIds.includes(talla.id)
                                                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                                                    : 'border-gray-300 hover:border-gray-400'
                                                    }`}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={tallaIds.includes(talla.id)}
                                                    onChange={() => handleTallaToggle(talla.id)}
                                                    className="sr-only"
                                                />
                                                <span className="font-medium text-sm">{talla.nombre}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Tallas Niños */}
                            {tallasNinos.length > 0 && (
                                <div>
                                    <h4 className="text-xs font-semibold text-gray-600 uppercase mb-2">Niños</h4>
                                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                                        {tallasNinos.map((talla) => (
                                            <label
                                                key={talla.id}
                                                className={`flex items-center justify-center px-3 py-2 border-2 rounded-lg cursor-pointer transition-all ${tallaIds.includes(talla.id)
                                                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                                                    : 'border-gray-300 hover:border-gray-400'
                                                    }`}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={tallaIds.includes(talla.id)}
                                                    onChange={() => handleTallaToggle(talla.id)}
                                                    className="sr-only"
                                                />
                                                <span className="font-medium text-sm">{talla.nombre}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {tallasGenerales.length === 0 && tallasNinos.length === 0 && (
                                <p className="text-sm text-gray-500 italic">No hay tallas disponibles para esta categoría</p>
                            )}
                        </div>
                    )}
                </div>

                {/* Multimedia - Imágenes del producto */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                        Imágenes del producto {!producto && <span className="text-red-500">*</span>}
                    </label>

                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                        {imagePreview ? (
                            <div className="space-y-4">
                                <div className="flex justify-center">
                                    <img
                                        src={imagePreview}
                                        alt="Preview"
                                        className="max-w-full h-64 object-contain rounded-lg"
                                    />
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setImageFile(null);
                                        setImagePreview('');
                                        setImagenUrl('');
                                    }}
                                    className="text-sm text-red-600 hover:text-red-700 font-medium"
                                >
                                    Eliminar imagen
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="flex justify-center">
                                    <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                    </svg>
                                </div>
                                <div>
                                    <label
                                        htmlFor="image-upload"
                                        className="cursor-pointer text-blue-600 hover:text-blue-700 font-medium"
                                    >
                                        Haz clic para subir
                                    </label>
                                    <span className="text-gray-500"> o arrastra las imágenes aquí</span>
                                    <input
                                        id="image-upload"
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        className="hidden"
                                    />
                                </div>
                                <p className="text-xs text-gray-500">PNG, JPG, GIF hasta 5MB</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
                        <div className="flex">
                            <div className="shrink-0">
                                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <div className="ml-3">
                                <p className="text-sm text-red-700">{error}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Submit Button */}
                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={loading || uploading}
                        className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        {loading || uploading ? (
                            <span className="flex items-center">
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                {uploading ? 'Subiendo imagen...' : 'Guardando...'}
                            </span>
                        ) : (
                            'Guardar Prenda'
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ProductForm;
