import { useState, useEffect } from 'react';
import { productoService } from '../services/productoService';
import type { Producto } from '../types';
import ProductForm from '../components/ProductForm';
import ConfirmModal from '../components/ConfirmModal';
import { toast } from 'react-toastify';

const Admin: React.FC = () => {
    const [productos, setProductos] = useState<Producto[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [showForm, setShowForm] = useState<boolean>(false);
    const [editingProduct, setEditingProduct] = useState<Producto | null>(null);
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [currentPage, setCurrentPage] = useState<number>(1);
    const itemsPerPage = 5;

    // Modal de confirmación
    const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);
    const [productToDelete, setProductToDelete] = useState<number | null>(null);

    useEffect(() => {
        fetchProductos();
    }, []);

    const fetchProductos = async (): Promise<void> => {
        try {
            setLoading(true);
            const data = await productoService.getAllProductos();
            setProductos(data);
        } catch (error) {
            console.error('Error al cargar productos:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = (id: number): void => {
        setProductToDelete(id);
        setShowConfirmModal(true);
    };

    const confirmDelete = async (): Promise<void> => {
        if (productToDelete === null) return;

        try {
            await productoService.deleteProducto(productToDelete);
            setProductos(productos.filter((p) => p.id !== productToDelete));
            toast.success('Producto eliminado exitosamente', {
                position: "top-right",
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
            });
        } catch (error) {
            console.error('Error al eliminar producto:', error);
            toast.error('Error al eliminar el producto', {
                position: "top-right",
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
            });
        } finally {
            setShowConfirmModal(false);
            setProductToDelete(null);
        }
    };

    const cancelDelete = (): void => {
        setShowConfirmModal(false);
        setProductToDelete(null);
    };

    const handleEdit = (producto: Producto): void => {
        setEditingProduct(producto);
        setShowForm(true);
    };

    const handleFormSuccess = (): void => {
        setShowForm(false);
        setEditingProduct(null);
        fetchProductos();
    };

    const handleAddNew = (): void => {
        setEditingProduct(null);
        setShowForm(true);
    };

    // Filtrar productos por búsqueda
    const productosFiltrados = productos.filter((producto) =>
        producto.nombre.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Paginación
    const totalPages = Math.ceil(productosFiltrados.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const productosPaginados = productosFiltrados.slice(startIndex, endIndex);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (showForm) {
        return (
            <div className="min-h-screen bg-gray-50 py-8">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <button
                        onClick={() => {
                            setShowForm(false);
                            setEditingProduct(null);
                        }}
                        className="mb-6 flex items-center text-gray-600 hover:text-gray-900"
                    >
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                        Volver a la lista
                    </button>
                    <ProductForm
                        producto={editingProduct}
                        onSuccess={handleFormSuccess}
                    />
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Gestión de Prendas</h1>
                            <p className="text-sm text-gray-600 mt-1">
                                Administra el catálogo de productos
                            </p>
                        </div>
                        <button
                            onClick={handleAddNew}
                            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2 shadow-md"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Añadir Nueva Prenda
                        </button>
                    </div>

                    {/* Search Bar */}
                    <div className="mt-6">
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="Buscar por nombre de prenda..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                            <svg
                                className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                    </div>
                </div>

                {/* Table */}
                <div className="bg-white rounded-lg shadow-md overflow-hidden">
                    {productosPaginados.length === 0 ? (
                        <div className="text-center py-12">
                            <p className="text-gray-500 text-lg">No se encontraron productos</p>
                        </div>
                    ) : (
                        <>
                            {/* Desktop Table */}
                            <div className="hidden md:block overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Imagen
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Nombre de la Prenda
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Precio
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Tallas Disponibles
                                            </th>
                                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Acciones
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {productosPaginados.map((producto) => (
                                            <tr key={producto.id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <img
                                                        src={producto.imagenUrl}
                                                        alt={producto.nombre}
                                                        className="w-16 h-16 object-cover rounded-lg"
                                                    />
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="text-sm font-medium text-gray-900">{producto.nombre}</div>
                                                    <div className="text-sm text-gray-500">{producto.categoriaNombre}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-bold text-blue-600">${producto.precio.toFixed(2)}</div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex gap-1 flex-wrap">
                                                        {producto.tallas.map((talla) => (
                                                            <span
                                                                key={talla.id}
                                                                className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded"
                                                            >
                                                                {talla.nombre}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-center">
                                                    <div className="flex items-center justify-center gap-2">
                                                        <button
                                                            onClick={() => handleEdit(producto)}
                                                            className="text-blue-600 hover:text-blue-800 font-medium transition-colors cursor-pointer"
                                                        >
                                                            Editar
                                                        </button>
                                                        <span className="text-gray-300">|</span>
                                                        <button
                                                            onClick={() => handleDelete(producto.id)}
                                                            className="text-red-600 hover:text-red-800 font-medium transition-colors cursor-pointer"
                                                        >
                                                            Eliminar
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile Cards */}
                            <div className="md:hidden divide-y divide-gray-200">
                                {productosPaginados.map((producto) => (
                                    <div key={producto.id} className="p-4">
                                        <div className="flex gap-4">
                                            <img
                                                src={producto.imagenUrl}
                                                alt={producto.nombre}
                                                className="w-20 h-20 object-cover rounded-lg shrink-0"
                                            />
                                            <div className="flex-1 min-w-0">
                                                <h3 className="text-sm font-medium text-gray-900 truncate">{producto.nombre}</h3>
                                                <p className="text-sm text-gray-500">{producto.categoriaNombre}</p>
                                                <p className="text-lg font-bold text-blue-600 mt-1">${producto.precio.toFixed(2)}</p>
                                                <div className="flex gap-1 flex-wrap mt-2">
                                                    {producto.tallas.map((talla) => (
                                                        <span
                                                            key={talla.id}
                                                            className="px-2 py-0.5 text-xs font-medium bg-gray-100 text-gray-800 rounded"
                                                        >
                                                            {talla.nombre}
                                                        </span>
                                                    ))}
                                                </div>
                                                <div className="flex gap-3 mt-3">
                                                    <button
                                                        onClick={() => handleEdit(producto)}
                                                        className="cursor-pointer text-sm text-blue-600 hover:text-blue-800 font-medium"
                                                    >
                                                        Editar
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(producto.id)}
                                                        className="text-sm text-red-600 hover:text-red-800 font-medium"
                                                    >
                                                        Eliminar
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Pagination */}
                            {totalPages > 1 && (
                                <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
                                    <div className="flex-1 flex justify-between sm:hidden">
                                        <button
                                            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                                            disabled={currentPage === 1}
                                            className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                                        >
                                            Anterior
                                        </button>
                                        <button
                                            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                                            disabled={currentPage === totalPages}
                                            className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                                        >
                                            Siguiente
                                        </button>
                                    </div>
                                    <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                                        <div>
                                            <p className="text-sm text-gray-700">
                                                Mostrando <span className="font-medium">{startIndex + 1}</span> a{' '}
                                                <span className="font-medium">{Math.min(endIndex, productosFiltrados.length)}</span> de{' '}
                                                <span className="font-medium">{productosFiltrados.length}</span> resultados
                                            </p>
                                        </div>
                                        <div>
                                            <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                                                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                                    <button
                                                        key={page}
                                                        onClick={() => setCurrentPage(page)}
                                                        className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${currentPage === page
                                                            ? 'z-10 bg-blue-600 border-blue-600 text-white'
                                                            : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                                                            }`}
                                                    >
                                                        {page}
                                                    </button>
                                                ))}
                                            </nav>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>

            {/* Modal de confirmación */}
            <ConfirmModal
                isOpen={showConfirmModal}
                title="Eliminar Producto"
                message="¿Estás seguro de que deseas eliminar este producto? Esta acción no se puede deshacer."
                onConfirm={confirmDelete}
                onCancel={cancelDelete}
                confirmText="Eliminar"
                cancelText="Cancelar"
            />
        </div>
    );
};

export default Admin;
