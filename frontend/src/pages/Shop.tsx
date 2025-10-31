import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { productoService } from '../services/productoService';
import { categoriaService } from '../services/categoriaService';
import { tallaService } from '../services/tallaService';
import type { Producto, Categoria, Talla } from '../types';

const Shop: React.FC = () => {
    const { categoria } = useParams<{ categoria: string }>();
    const [productos, setProductos] = useState<Producto[]>([]);
    const [categorias, setCategorias] = useState<Categoria[]>([]);
    const [tallas, setTallas] = useState<Talla[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    // Búsqueda
    const [searchTerm, setSearchTerm] = useState<string>('');

    // Filtros
    const [selectedCategorias, setSelectedCategorias] = useState<number[]>([]);
    const [selectedTallas, setSelectedTallas] = useState<number[]>([]);
    const [precioMin, setPrecioMin] = useState<number>(0);
    const [precioMax, setPrecioMax] = useState<number>(500);
    const [sortBy, setSortBy] = useState<string>('precio-bajo');

    // UI
    const [showFilters, setShowFilters] = useState<boolean>(false);

    // Paginación
    const [paginaActual, setPaginaActual] = useState<number>(1);
    const productosPorPagina = 9;

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        // Solo aplicar filtro de categoría si el usuario navega activamente
        // No aplicar en la carga inicial (refresco)
        if (categoria && categorias.length > 0 && productos.length > 0) {
            const cat = categorias.find(c => c.nombre.toLowerCase() === categoria.toLowerCase());
            if (cat && !selectedCategorias.includes(cat.id)) {
                setSelectedCategorias([cat.id]);
            }
        }
    }, [categoria]);

    const fetchData = async (): Promise<void> => {
        try {
            setLoading(true);
            const [productosData, categoriasData, tallasData] = await Promise.all([
                productoService.getAllProductos(),
                categoriaService.getAllCategorias(),
                tallaService.getAllTallas(),
            ]);

            setProductos(productosData);
            setCategorias(categoriasData);
            setTallas(tallasData);
        } catch (error) {
            console.error('Error al cargar datos:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCategoriaToggle = (id: number): void => {
        setSelectedCategorias((prev) =>
            prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
        );
    };

    const handleTallaToggle = (id: number): void => {
        setSelectedTallas((prev) =>
            prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
        );
    };

    const clearFilters = (): void => {
        setSelectedCategorias([]);
        setSelectedTallas([]);
        setPrecioMin(0);
        setPrecioMax(500);
        setSearchTerm('');
    };

    // Separar tallas en generales y de niños
    const tallasGenerales = tallas.filter(t =>
        ['XS', 'S', 'M', 'L', 'XL', 'XXL'].includes(t.nombre.toUpperCase())
    );
    const tallasNinos = tallas.filter(t =>
        ['4', '6', '8', '10', '12'].includes(t.nombre)
    );

    // Obtener el título dinámico según las categorías seleccionadas
    const getTituloDinamico = (): string => {
        if (selectedCategorias.length === 0) {
            return 'Todos los Productos';
        }
        if (selectedCategorias.length === 1) {
            const cat = categorias.find(c => c.id === selectedCategorias[0]);
            return cat ? cat.nombre : 'Productos';
        }
        return 'General';
    };

    // Filtrar productos
    const productosFiltrados = productos.filter((producto) => {
        // Filtro por búsqueda
        if (searchTerm.trim() !== '') {
            const search = searchTerm.toLowerCase();
            const matchNombre = producto.nombre.toLowerCase().includes(search);
            const matchCategoria = producto.categoriaNombre.toLowerCase().includes(search);
            if (!matchNombre && !matchCategoria) {
                return false;
            }
        }

        // Filtro por categoría
        if (selectedCategorias.length > 0 && !selectedCategorias.includes(producto.categoriaId)) {
            return false;
        }

        // Filtro por talla
        if (selectedTallas.length > 0) {
            const tieneTalla = producto.tallas.some(t => selectedTallas.includes(t.id));
            if (!tieneTalla) return false;
        }

        // Filtro por precio
        if (producto.precio < precioMin || producto.precio > precioMax) {
            return false;
        }

        return true;
    });

    // Ordenar productos
    const productosOrdenados = [...productosFiltrados].sort((a, b) => {
        switch (sortBy) {
            case 'precio-bajo':
                return a.precio - b.precio;
            case 'precio-alto':
                return b.precio - a.precio;
            case 'nombre':
                return a.nombre.localeCompare(b.nombre);
            default:
                return 0;
        }
    });

    // Paginación
    const totalPaginas = Math.ceil(productosOrdenados.length / productosPorPagina);
    const indiceInicio = (paginaActual - 1) * productosPorPagina;
    const indiceFin = indiceInicio + productosPorPagina;
    const productosPaginados = productosOrdenados.slice(indiceInicio, indiceFin);

    // Resetear a página 1 cuando cambien los filtros
    useEffect(() => {
        setPaginaActual(1);
    }, [selectedCategorias, selectedTallas, precioMin, precioMax, searchTerm, sortBy]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Sidebar Filters */}
                    <aside className={`lg:w-64 ${showFilters ? 'block' : 'hidden lg:block'}`}>
                        <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-bold text-gray-900">Filtros</h2>
                                <button
                                    onClick={clearFilters}
                                    className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                                >
                                    Limpiar
                                </button>
                            </div>

                            {/* Categorías */}
                            <div className="mb-6">
                                <button
                                    className="flex items-center justify-between w-full mb-3"
                                    onClick={() => document.getElementById('categorias-filter')?.classList.toggle('hidden')}
                                >
                                    <h3 className="font-semibold text-gray-900">Categorías</h3>
                                    <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>
                                <div id="categorias-filter" className="space-y-2">
                                    {categorias.map((categoria) => (
                                        <label key={categoria.id} className="flex items-center cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={selectedCategorias.includes(categoria.id)}
                                                onChange={() => handleCategoriaToggle(categoria.id)}
                                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                            />
                                            <span className="ml-2 text-sm text-gray-700">{categoria.nombre}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Tallas */}
                            <div className="mb-6">
                                <button
                                    className="flex items-center justify-between w-full mb-3"
                                    onClick={() => document.getElementById('tallas-filter')?.classList.toggle('hidden')}
                                >
                                    <h3 className="font-semibold text-gray-900">Tallas</h3>
                                    <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>
                                <div id="tallas-filter" className="space-y-3">
                                    {/* Tallas Generales */}
                                    {tallasGenerales.length > 0 && (
                                        <div className="border-b border-gray-200 pb-3">
                                            <button
                                                className="flex items-center justify-between w-full mb-2"
                                                onClick={() => document.getElementById('tallas-general')?.classList.toggle('hidden')}
                                            >
                                                <h4 className="text-xs font-semibold text-gray-600 uppercase">General</h4>
                                                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                                </svg>
                                            </button>
                                            <div id="tallas-general" className="grid grid-cols-2 gap-2">
                                                {tallasGenerales.map((talla) => (
                                                    <label key={talla.id} className="flex items-center cursor-pointer">
                                                        <input
                                                            type="checkbox"
                                                            checked={selectedTallas.includes(talla.id)}
                                                            onChange={() => handleTallaToggle(talla.id)}
                                                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                                        />
                                                        <span className="ml-2 text-sm text-gray-700">{talla.nombre}</span>
                                                    </label>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Tallas Niños */}
                                    {tallasNinos.length > 0 && (
                                        <div>
                                            <button
                                                className="flex items-center justify-between w-full mb-2"
                                                onClick={() => document.getElementById('tallas-ninos')?.classList.toggle('hidden')}
                                            >
                                                <h4 className="text-xs font-semibold text-gray-600 uppercase">Niños</h4>
                                                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                                </svg>
                                            </button>
                                            <div id="tallas-ninos" className="grid grid-cols-2 gap-2">
                                                {tallasNinos.map((talla) => (
                                                    <label key={talla.id} className="flex items-center cursor-pointer">
                                                        <input
                                                            type="checkbox"
                                                            checked={selectedTallas.includes(talla.id)}
                                                            onChange={() => handleTallaToggle(talla.id)}
                                                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                                        />
                                                        <span className="ml-2 text-sm text-gray-700">{talla.nombre}</span>
                                                    </label>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Precio */}
                            <div className="mb-6">
                                <button
                                    className="flex items-center justify-between w-full mb-3"
                                    onClick={() => document.getElementById('precio-filter')?.classList.toggle('hidden')}
                                >
                                    <h3 className="font-semibold text-gray-900">Precio</h3>
                                    <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>
                                <div id="precio-filter" className="space-y-4">
                                    <div>
                                        <label className="block text-sm text-gray-700 mb-2">
                                            Mínimo: ${precioMin}
                                        </label>
                                        <input
                                            type="range"
                                            min="0"
                                            max="500"
                                            step="10"
                                            value={precioMin}
                                            onChange={(e) => setPrecioMin(Number(e.target.value))}
                                            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-gray-700 mb-2">
                                            Máximo: ${precioMax}
                                        </label>
                                        <input
                                            type="range"
                                            min="0"
                                            max="500"
                                            step="10"
                                            value={precioMax}
                                            onChange={(e) => setPrecioMax(Number(e.target.value))}
                                            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                                        />
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={() => setShowFilters(false)}
                                className="lg:hidden w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                Aplicar Filtros
                            </button>
                        </div>
                    </aside>

                    {/* Products Grid */}
                    <main className="flex-1">
                        {/* Barra de búsqueda */}
                        <div className="mb-6">
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="Buscar productos por nombre o categoría..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
                                />
                                <svg
                                    className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </div>
                        </div>

                        {/* Header */}
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
                            <div>
                                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                                    {getTituloDinamico()}
                                </h1>
                                <p className="text-sm text-gray-600 mt-1">
                                    Mostrando {productosOrdenados.length} de {productos.length} productos
                                </p>
                            </div>

                            <div className="flex items-center gap-4 w-full sm:w-auto">
                                <button
                                    onClick={() => setShowFilters(!showFilters)}
                                    className="lg:hidden flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                                >
                                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                                    </svg>
                                    Filtros
                                </button>

                                <div className="flex items-center gap-2 flex-1 sm:flex-initial">
                                    <label className="text-sm text-gray-700 whitespace-nowrap">Ordenar por:</label>
                                    <select
                                        value={sortBy}
                                        onChange={(e) => setSortBy(e.target.value)}
                                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                                    >
                                        <option value="precio-bajo">Precio más bajo</option>
                                        <option value="precio-alto">Precio más alto</option>
                                        <option value="nombre">Nombre</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Products Grid */}
                        {productosOrdenados.length === 0 ? (
                            <div className="text-center py-12">
                                <p className="text-gray-500 text-lg">No se encontraron productos con los filtros seleccionados</p>
                            </div>
                        ) : (
                            <>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {productosPaginados.map((producto) => (
                                        <div key={producto.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300">
                                            <div className="aspect-square bg-gray-100 overflow-hidden">
                                                <img
                                                    src={producto.imagenUrl}
                                                    alt={producto.nombre}
                                                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                                                />
                                            </div>

                                            <div className="p-4">
                                                <h3 className="text-lg font-semibold text-gray-900 mb-3">
                                                    {producto.nombre}
                                                </h3>
                                                <p className="text-2xl font-bold text-blue-600 mb-4">
                                                    ${producto.precio.toFixed(2)}
                                                </p>

                                                {/* Tallas disponibles */}
                                                <div className="mb-4">
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                        Tallas disponibles:
                                                    </label>
                                                    <div className="flex gap-2 flex-wrap">
                                                        {producto.tallas.map((talla) => (
                                                            <span
                                                                key={talla.id}
                                                                className="px-3 py-1 bg-gray-100 text-gray-700 border border-gray-300 rounded-md text-sm font-medium"
                                                            >
                                                                {talla.nombre}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>

                                                <button
                                                    className="w-full bg-blue-600 text-white py-2.5 rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center justify-center gap-2"
                                                >
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                    </svg>
                                                    Ver Detalles
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Paginación */}
                                {totalPaginas > 1 && (
                                    <div className="mt-8 flex justify-center items-center gap-2">
                                        <button
                                            onClick={() => setPaginaActual(prev => Math.max(1, prev - 1))}
                                            disabled={paginaActual === 1}
                                            className="px-4 py-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                        >
                                            ← Anterior
                                        </button>

                                        <div className="flex gap-1">
                                            {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((numeroPagina) => (
                                                <button
                                                    key={numeroPagina}
                                                    onClick={() => setPaginaActual(numeroPagina)}
                                                    className={`px-4 py-2 rounded-lg transition-colors ${paginaActual === numeroPagina
                                                        ? 'bg-blue-600 text-white'
                                                        : 'border border-gray-300 bg-white hover:bg-gray-50'
                                                        }`}
                                                >
                                                    {numeroPagina}
                                                </button>
                                            ))}
                                        </div>

                                        <button
                                            onClick={() => setPaginaActual(prev => Math.min(totalPaginas, prev + 1))}
                                            disabled={paginaActual === totalPaginas}
                                            className="px-4 py-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                        >
                                            Siguiente →
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
};

export default Shop;
