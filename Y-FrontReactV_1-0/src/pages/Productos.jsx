// src/pages/Productos.jsx
import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getProductos, getMarcas } from '../services/api';
import ProductCard from '../components/ProductCard';
import CategoryBar from '../layouts/CategoryBar';

// ─── Sub-componentes locales ────────────────────────────────────────────────

const SkeletonCard = ({ delay = 0 }) => (
  <div
    className="bg-white rounded-xl overflow-hidden border border-gray-100 animate-pulse"
    style={{ animationDelay: `${delay}ms` }}
  >
    <div className="aspect-square bg-gray-200" />
    <div className="p-3 space-y-2">
      <div className="h-2.5 bg-gray-200 rounded w-1/3" />
      <div className="h-3.5 bg-gray-200 rounded w-4/5" />
      <div className="h-3.5 bg-gray-200 rounded w-3/5" />
      <div className="h-5  bg-gray-200 rounded w-2/5 mt-1" />
      <div className="h-8  bg-gray-200 rounded-lg mt-2" />
    </div>
  </div>
);

const SortIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" />
    <line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" />
  </svg>
);

const ChevronDownIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="7 10 12 15 17 10" />
  </svg>
);

const FilterIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
  </svg>
);

const XIcon = ({ size = 12 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

// ─── Constantes ─────────────────────────────────────────────────────────────

const ORDERING_OPTIONS = [
  { label: 'Más relevante', value: '' },
  { label: 'Precio: menor a mayor', value: 'precio' },
  { label: 'Precio: mayor a menor', value: '-precio' },
  { label: 'Más reciente', value: '-id' },
  { label: 'Nombre A-Z', value: 'nombre' },
];

const TIPO_OPTIONS = [
  { label: 'Todos los tipos', value: '' },
  { label: 'Producto', value: 'producto' },
  { label: 'Paquete', value: 'paquete' },
  { label: 'Servicio', value: 'servicio' },
];

// ─── Componente principal ───────────────────────────────────────────────────

const Productos = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Parámetros de URL (fuente de verdad de todos los filtros)
  const search = searchParams.get('search') || '';
  const cat = searchParams.get('cat') || '';
  const marcaParam = searchParams.get('marca') || '';
  const precioMin = searchParams.get('precio_min') || '';
  const precioMax = searchParams.get('precio_max') || '';
  const tipoParam = searchParams.get('tipo') || '';

  // Estado local del ordenamiento (no necesita URL para funcionar)
  const [ordering, setOrdering] = useState('');

  // Estado de los inputs de precio (local hasta que el usuario aplica)
  const [inputMin, setInputMin] = useState(precioMin);
  const [inputMax, setInputMax] = useState(precioMax);

  // Panel de filtros abierto/cerrado
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Marcas cargadas desde la API
  const [marcas, setMarcas] = useState([]);
  const [marcasLoading, setMarcasLoading] = useState(false);

  // Productos y paginación
  const [productos, setProductos] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState(null);

  const pageRef = useRef(1);
  const sentinelRef = useRef(null);
  const fetchingRef = useRef(false);

  // ── Carga dinámica de marcas (más robusta ante fallos backend) ──────────
  useEffect(() => {
    let isMounted = true;

    const cargarMarcas = async () => {
      try {
        setMarcasLoading(true);

        const res = await getMarcas();

        if (!isMounted) return;

        const data = res.data?.results ?? res.data;

        setMarcas(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error al cargar marcas:", err);

        // fallback seguro para evitar crash en UI
        if (isMounted) {
          setMarcas([]);
        }
      } finally {
        if (isMounted) {
          setMarcasLoading(false);
        }
      }
    };

    cargarMarcas();

    return () => {
      isMounted = false;
    };
  }, []);

  // ── Fetch de productos ────────────────────────────────────────────────
  const fetchProductos = useCallback(
    async (pageNum, reset = false) => {
      if (fetchingRef.current) return;
      fetchingRef.current = true;
      setLoading(true);
      setError(null);
      if (reset) setInitialLoading(true);

      try {
        const params = { page: pageNum };
        if (search) params.search = search;
        if (cat) params.categoria = cat;
        if (marcaParam) params.marca = marcaParam;
        if (precioMin) params.precio_min = precioMin;
        if (precioMax) params.precio_max = precioMax;
        if (tipoParam) params.tipo_publicacion = tipoParam;
        if (ordering) params.ordering = ordering;

        const res = await getProductos(params);
        const data = res.data;
        const list = data?.results ?? (Array.isArray(data) ? data : []);
        const count = data?.count ?? list.length;

        setTotalCount(count);
        setProductos((prev) => (reset ? list : [...prev, ...list]));
        setHasMore(data?.next != null || (reset ? list.length : 0) < count);
      } catch (err) {
        setError('No pudimos cargar los productos. Verifica tu conexión.');
        console.error(err);
      } finally {
        setLoading(false);
        setInitialLoading(false);
        fetchingRef.current = false;
      }
    },
    [search, cat, marcaParam, precioMin, precioMax, tipoParam, ordering]
  );

  // Reset y recarga cuando cambia cualquier filtro
  useEffect(() => {
    pageRef.current = 1;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchProductos(1, true);
  }, [fetchProductos]);

  // Infinite scroll
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore || loading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          pageRef.current += 1;
          fetchProductos(pageRef.current);
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loading, fetchProductos]);

  // Sincroniza inputs de precio cuando los params de URL cambian externamente
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setInputMin(precioMin);
    setInputMax(precioMax);
  }, [precioMin, precioMax]);
  // ── Helpers para actualizar URL params ────────────────────────────────

  /** Actualiza un único param sin borrar los demás */
  const setParam = useCallback((key, value) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    });
  }, [setSearchParams]);

  /** Limpia todos los filtros (conserva solo search si existe) */
  const limpiarFiltros = useCallback(() => {
    setSearchParams((prev) => {
      const next = new URLSearchParams();
      if (prev.get('search')) next.set('search', prev.get('search'));
      return next;
    });
    setOrdering('');
    setInputMin('');
    setInputMax('');
  }, [setSearchParams]);

  /** Aplica rango de precio al URL */
  const aplicarPrecio = useCallback(() => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (inputMin) next.set('precio_min', inputMin); else next.delete('precio_min');
      if (inputMax) next.set('precio_max', inputMax); else next.delete('precio_max');
      return next;
    });
  }, [inputMin, inputMax, setSearchParams]);

  // ── Conteo de filtros activos (para badge) ────────────────────────────
  const activeFilterCount = [marcaParam, precioMin, precioMax, tipoParam, cat].filter(Boolean).length;

  // ── Chips de filtros activos ──────────────────────────────────────────
  const chips = [
    cat && { label: `Categoría: ${cat}`, onRemove: () => setParam('cat', '') },
    marcaParam && { label: `Marca: ${marcaParam}`, onRemove: () => setParam('marca', '') },
    tipoParam && { label: `Tipo: ${tipoParam}`, onRemove: () => setParam('tipo', '') },
    precioMin && { label: `Desde S/ ${precioMin}`, onRemove: () => setParam('precio_min', '') },
    precioMax && { label: `Hasta S/ ${precioMax}`, onRemove: () => setParam('precio_max', '') },
  ].filter(Boolean);

  // ────────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <CategoryBar />

      <main className="flex-1 w-full px-4 md:px-6 py-6">

        {/* ── Barra superior: conteo + filtros + ordenamiento ─────────── */}
        {/* ── Barra superior: conteo + filtros + ordenamiento ─────────── */}
        <div className="flex items-center justify-between mb-3 gap-3 flex-wrap">

          {/* Izquierda: búsqueda activa + conteo */}
          <div>
            {search && (
              <p className="text-[13px] text-gray-400 mb-0.5">
                Resultados para: <strong className="text-gray-700">&ldquo;{search}&rdquo;</strong>
              </p>
            )}
            {!initialLoading && (
              <p className="text-[15px] text-gray-500">
                <span className="font-bold text-gray-800">{totalCount}</span>{' '}
                {totalCount === 1 ? 'producto encontrado' : 'productos encontrados'}
              </p>
            )}
          </div>

          {/* Derecha: botón Filtros + selector ordenamiento */}
          <div className="flex items-center gap-3">

            {/* Botón filtros */}
            <button
              onClick={() => setFiltersOpen((o) => !o)}
              className={`flex items-center gap-1.5 border rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors
        ${filtersOpen
                  ? 'bg-red-600 text-white border-red-600'
                  : 'border-gray-200 text-gray-600 bg-white hover:border-red-400'}`}
            >
              <FilterIcon />
              Filtros
              {activeFilterCount > 0 && (
                <span className={`rounded-full w-4 h-4 flex items-center justify-center text-[10px] font-bold
          ${filtersOpen ? 'bg-white text-red-600' : 'bg-red-600 text-white'}`}>
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Ordenamiento */}
            <div className="flex items-center gap-2 text-[13px]">
              <SortIcon />
              <span className="text-gray-500 hidden sm:inline">Ordenar:</span>
              <div className="relative">
                <select
                  value={ordering}
                  onChange={(e) => setOrdering(e.target.value)}
                  className="border border-gray-200 rounded-lg pl-3 pr-8 py-1.5 text-[13px] outline-none focus:border-red-500 bg-white cursor-pointer appearance-none"
                >
                  {ORDERING_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
                <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                  <ChevronDownIcon />
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* ── Panel de filtros (expandible) ───────────────────────────── */}
        {filtersOpen && (
          <div className="bg-white border border-gray-200 rounded-xl p-4 mb-4 flex flex-wrap gap-4 items-end">

            {/* Marca */}
            <div className="flex flex-col gap-1 min-w-[160px]">
              <label className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide">Marca</label>
              <div className="relative">
                <select
                  value={marcaParam}
                  onChange={(e) => setParam('marca', e.target.value)}
                  disabled={marcasLoading}
                  className="border border-gray-200 rounded-lg pl-3 pr-8 py-1.5 text-xs outline-none focus:border-red-500 bg-white cursor-pointer appearance-none w-full disabled:opacity-50"
                >
                  <option value="">Todas las marcas</option>
                  {marcas.map((m) => (
                    <option key={m.id} value={m.nombre}>{m.nombre}</option>
                  ))}
                </select>
                <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                  <ChevronDownIcon />
                </div>
              </div>
            </div>

            {/* Tipo de publicación */}
            <div className="flex flex-col gap-1 min-w-[150px]">
              <label className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide">Tipo</label>
              <div className="relative">
                <select
                  value={tipoParam}
                  onChange={(e) => setParam('tipo', e.target.value)}
                  className="border border-gray-200 rounded-lg pl-3 pr-8 py-1.5 text-xs outline-none focus:border-red-500 bg-white cursor-pointer appearance-none w-full"
                >
                  {TIPO_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
                <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                  <ChevronDownIcon />
                </div>
              </div>
            </div>

            {/* Rango de precio */}
            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide">Precio (S/)</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0"
                  placeholder="Mín"
                  value={inputMin}
                  onChange={(e) => setInputMin(e.target.value)}
                  className="border border-gray-200 rounded-lg px-3 py-1.5 text-xs outline-none focus:border-red-500 w-20"
                />
                <span className="text-gray-400 text-xs">—</span>
                <input
                  type="number"
                  min="0"
                  placeholder="Máx"
                  value={inputMax}
                  onChange={(e) => setInputMax(e.target.value)}
                  className="border border-gray-200 rounded-lg px-3 py-1.5 text-xs outline-none focus:border-red-500 w-20"
                />
                <button
                  onClick={aplicarPrecio}
                  className="bg-gray-800 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-gray-900 transition-colors"
                >
                  Aplicar
                </button>
              </div>
            </div>

            {/* Botón limpiar (solo si hay filtros activos) */}
            {activeFilterCount > 0 && (
              <button
                onClick={limpiarFiltros}
                className="ml-auto text-xs text-red-600 hover:text-red-700 font-medium underline underline-offset-2 self-end pb-1.5"
              >
                Limpiar filtros
              </button>
            )}
          </div>
        )}

        {/* ── Chips de filtros activos ─────────────────────────────────── */}
        {chips.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {chips.map((chip) => (
              <span
                key={chip.label}
                className="flex items-center gap-1.5 bg-red-50 text-red-700 border border-red-200 rounded-full px-3 py-1 text-xs font-medium"
              >
                {chip.label}
                <button onClick={chip.onRemove} className="hover:text-red-900 transition-colors">
                  <XIcon />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* ── Estados: error / skeleton / grid / vacío ────────────────── */}

        {error && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="text-4xl mb-4">😕</div>
            <p className="text-gray-500 mb-4">{error}</p>
            <button
              onClick={() => fetchProductos(1, true)}
              className="bg-red-600 text-white px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-red-700 transition-colors"
            >
              Reintentar
            </button>
          </div>
        )}

        {initialLoading && !error && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8 gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <SkeletonCard key={i} delay={i * 40} />
            ))}
          </div>
        )}

        {!initialLoading && !error && productos.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8 gap-4">
            {productos.map((producto, i) => (
              <ProductCard
                key={producto.id}
                producto={producto}
                animationDelay={Math.min(i * 40, 400)}
              />
            ))}
            {loading && Array.from({ length: 8 }).map((_, i) => (
              <SkeletonCard key={`sk-${i}`} delay={i * 40} />
            ))}
          </div>
        )}

        {!initialLoading && !error && productos.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="text-5xl mb-4">🔍</div>
            <h3 className="text-lg font-semibold text-gray-700 mb-2">No encontramos productos</h3>
            <p className="text-sm text-gray-400 mb-6 max-w-sm">
              {search
                ? `No hay resultados para "${search}". Intenta con otro término.`
                : chips.length > 0
                  ? 'Ningún producto coincide con los filtros aplicados.'
                  : 'No hay productos en esta categoría por ahora.'}
            </p>
            <button
              onClick={limpiarFiltros}
              className="bg-red-600 text-white px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-red-700 transition-colors"
            >
              {chips.length > 0 ? 'Limpiar filtros' : 'Ver todos los productos'}
            </button>
          </div>
        )}

        {/* Sentinel de infinite scroll */}
        {hasMore && !error && (
          <div ref={sentinelRef} className="flex justify-center py-8">
            {loading && !initialLoading && (
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" strokeOpacity="0.3" />
                  <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
                </svg>
                Cargando más productos...
              </div>
            )}
          </div>
        )}

        {!hasMore && !initialLoading && productos.length > 0 && (
          <div className="flex justify-center py-8">
            <p className="text-sm text-gray-400 flex items-center gap-2">
              <span>🎉</span> Has visto todos los productos
            </p>
          </div>
        )}

      </main>
    </div>
  );
};

export default Productos;