// src/pages/ProductoDetalle.jsx
import { useReducer, useEffect, useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { getProducto, getStockProducto, notificarStockCarrito } from "../services/api";
import CategoryBar from '../layouts/CategoryBar';
import styles from './det-producto.module.css';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// ─── useReducer: agrupa los 4 estados en un solo dispatch ─────────────────
const estadoInicial = {
  producto: null,
  loading: true,
  error: null,
  cantidad: 1,
  imagenSeleccionada: null,      // 👈 NUEVO: imagen principal actual
  galeriaImagenes: [],           // 👈 NUEVO: array de URLs únicas para la galería
};

function detalleReducer(state, action) {
  switch (action.type) {
    case 'FETCH_START':
      return { ...estadoInicial, loading: true };
    case 'FETCH_OK':
      return {
        ...state,
        loading: false,
        producto: action.payload,
        // 👈 Procesamos las imágenes al recibir el producto
        imagenSeleccionada: action.payload.imagenPrincipal || action.payload.imagen,
        galeriaImagenes: action.payload.galeriaUrls || [],
      };
    case 'FETCH_ERROR':
      return { ...state, loading: false, error: action.payload };
    case 'SET_CANTIDAD':
      return { ...state, cantidad: action.payload };
    case 'SET_IMAGEN':           // 👈 NUEVO: para cambiar la imagen al hacer clic
      return { ...state, imagenSeleccionada: action.payload };
    case 'SET_STOCK_REAL':
      return { ...state, stockReal: action.payload, stockCargando: false };
    case 'STOCK_CARGANDO':
      return { ...state, stockCargando: true };
        default:
      return state;
  }
}

// ─── Función para procesar imágenes del producto ──────────────────────────
const procesarImagenesProducto = (productoRaw) => {
  // Si no hay producto, devolvemos valores por defecto
  if (!productoRaw) {
    return { imagenPrincipal: null, galeriaUrls: [] };
  }

  let imagenesUrls = [];
  let principal = null;

  // 1️⃣ CASO 1: El producto tiene el array 'imagenes' (estructura moderna)
  if (productoRaw.imagenes && Array.isArray(productoRaw.imagenes) && productoRaw.imagenes.length > 0) {
    // Extraer todas las URLs
    imagenesUrls = productoRaw.imagenes.map(img => img.imagen_url).filter(Boolean);
    
    // Buscar la imagen que es principal (es_principal === true)
    const imgPrincipal = productoRaw.imagenes.find(img => img.es_principal === true);
    
    if (imgPrincipal) {
      principal = imgPrincipal.imagen_url;
    } else {
      // Si no hay marcada como principal, usar la primera
      principal = imagenesUrls[0];
    }
  }
  // 2️⃣ CASO 2: El producto tiene el campo 'imagen' (estructura legacy)
  else if (productoRaw.imagen) {
    principal = productoRaw.imagen;
    imagenesUrls = [productoRaw.imagen];
  }

  // 3️⃣ Eliminar duplicados (usando Set)
  const urlsUnicas = [...new Set(imagenesUrls)];
  
  // Asegurar que la imagen principal esté incluida en la galería
  // y que sea la primera si existe
  let galeriaFinal = urlsUnicas;
  if (principal && !galeriaFinal.includes(principal)) {
    galeriaFinal = [principal, ...galeriaFinal];
  }

  // Normalizar URLs relativas a absolutas
  const normalizarUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return `${BASE_URL}${url}`;
  };

  return {
    imagenPrincipal: normalizarUrl(principal),
    galeriaUrls: galeriaFinal.map(normalizarUrl).filter(Boolean),
  };
};

// ─── Íconos inline (mismo patrón que el resto del proyecto) ───────────────
const ArrowLeftIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="19" y1="12" x2="5" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </svg>
);

const CartIcon = ({ size = 17 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="9" cy="21" r="1" />
    <circle cx="20" cy="21" r="1" />
    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
  </svg>
);

const HeartIcon = ({ size = 17 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);

const PackageIcon = ({ size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="#d1d5db" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="16.5" y1="9.4" x2="7.5" y2="4.21" />
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
    <line x1="12" y1="22.08" x2="12" y2="12" />
  </svg>
);

const ChevronRightIcon = ({ size = 10 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

// Mismo mapa de íconos de categoría que usa ProductCard y CategoryBar
const CategoryIcon = ({ slug = '', size = 11 }) => {
  const icons = {
    utiles:     <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="2" x2="22" y2="6" /><path d="M7.5 20.5 19 9l-4-4L3.5 16.5 2 22z" /></svg>,
    oficina:    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>,
    arte:       <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="13.5" cy="6.5" r=".5" /><circle cx="17.5" cy="10.5" r=".5" /><circle cx="8.5" cy="7.5" r=".5" /><circle cx="6.5" cy="12.5" r=".5" /><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" /></svg>,
    tecnologia: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" /></svg>,
    cuadernos:  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>,
    libros:     <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>,
    juguetes:   <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="6" y1="5" x2="6" y2="19" /><line x1="18" y1="5" x2="18" y2="19" /><line x1="2" y1="12" x2="22" y2="12" /><line x1="6" y1="19" x2="18" y2="19" /><line x1="6" y1="5" x2="18" y2="5" /></svg>,
    regalos:    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 12 20 22 4 22 4 12" /><rect x="2" y="7" width="20" height="5" /><line x1="12" y1="22" x2="12" y2="7" /><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" /><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" /></svg>,
  };
  const key = Object.keys(icons).find(k => slug.toLowerCase().includes(k));
  return key ? icons[key] : null;
};

// ─── Spinner reutilizable ──────────────────────────────────────────────────
const Spinner = () => (
  <svg className="animate-spin text-red-600" width="28" height="28" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" strokeOpacity="0.2" />
    <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
  </svg>
);

// ─── Helper seguro para capitalizar ────────────────────────────────────────
const capitalize = (str) => {
  const s = String(str ?? '');
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
};

// ─── Componente principal ──────────────────────────────────────────────────
const ProductoDetalle = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [state, dispatch] = useReducer(detalleReducer, estadoInicial);
  const { producto, loading, error, cantidad, imagenSeleccionada, galeriaImagenes, stockReal, stockCargando } = state;

  useEffect(() => {
    if (!id) return;

    dispatch({ type: 'FETCH_START' });

    getProducto(id)
      .then((res) => {
        const productoRaw = res.data;
        // 👈 Procesamos las imágenes ANTES de guardar en el estado
        const { imagenPrincipal, galeriaUrls } = procesarImagenesProducto(productoRaw);
        
        // Enviamos el producto ENRIQUECIDO con las URLs procesadas
        dispatch({ 
          type: 'FETCH_OK', 
          payload: {
            ...productoRaw,
            imagenPrincipal,
            galeriaUrls,
          }
        });

        // Consultar stock real al ms-inventory
        dispatch({ type: 'STOCK_CARGANDO' });
        getStockProducto(productoRaw.id).then((stockMs) => {
          dispatch({
            type: 'SET_STOCK_REAL',
            payload: stockMs !== null ? stockMs : (productoRaw.stock ?? 99),
          });
        });
      })
      .catch((err) =>
        dispatch({
          type: 'FETCH_ERROR',
          payload:
            err.response?.status === 404
              ? 'Producto no encontrado.'
              : 'Ocurrió un error al cargar el producto.',
        })
      );
  }, [id]);

  // 👈 Helper para cambiar la imagen al hacer clic en una miniatura
  const cambiarImagen = useCallback((url) => {
    if (url) {
      dispatch({ type: 'SET_IMAGEN', payload: url });
    }
  }, []);

  const stockDisponible = stockReal ?? producto?.stock ?? 99;
  const tieneStock    = stockDisponible > 0;
  const stockMax      = stockDisponible;
  // Usamos la imagen seleccionada o fallback a la del producto
  const imagenActual  = imagenSeleccionada || producto?.imagenPrincipal || producto?.imagen;
  const precio        = parseFloat(producto?.precio || 0).toFixed(2);
  
  const _cat = producto?.categoria;
  // El endpoint de detalle devuelve categoria como objeto {id, nombre, activo}
  // mientras que el listado lo devuelve como string — blindamos ambos casos
  const categoriaSlug = _cat && typeof _cat === 'object'
    ? String(_cat.nombre ?? '').toLowerCase()
    : String(_cat ?? '').toLowerCase();

  // Igual para marca: puede llegar como objeto {id, nombre} o string plano
  const marcaNombre = producto?.marca && typeof producto.marca === 'object'
    ? String(producto.marca.nombre ?? '')
    : String(producto?.marca ?? '');

  const incrementar = () =>
    dispatch({ type: 'SET_CANTIDAD', payload: Math.min(cantidad + 1, stockMax) });
  const decrementar = () =>
    dispatch({ type: 'SET_CANTIDAD', payload: Math.max(cantidad - 1, 1) });

  // ── Render: loading ──────────────────────────────
  if (loading) {
    return (
      <div className={styles.wrapper}>
        <CategoryBar />
        <div className={styles.loadingState}>
          <Spinner />
          <span>Cargando producto...</span>
        </div>
      </div>
    );
  }

  // ── Render: error ────────────────────────────────
  if (error || !producto) {
    return (
      <div className={styles.wrapper}>
        <CategoryBar />
        <div className={styles.errorState}>
          <span className={styles.errorEmoji}>📦</span>
          <h2 className={styles.errorTitle}>{error || 'Producto no encontrado'}</h2>
          <p className={styles.errorDesc}>Verifica la URL o vuelve al catálogo.</p>
          <Link to="/productos" className={styles.backLink} style={{ marginTop: '1rem' }}>
            <ArrowLeftIcon size={13} />
            Volver al catálogo
          </Link>
        </div>
      </div>
    );
  }

  // ── Render: detalle ──────────────────────────────
  return (
    <div className={styles.wrapper}>
      <CategoryBar />

      {/* Breadcrumb */}
      <nav className={styles.breadcrumb} aria-label="breadcrumb">
        <Link to="/productos">Productos</Link>
        {categoriaSlug && (
          <>
            <ChevronRightIcon />
            <Link to={`/productos?cat=${encodeURIComponent(categoriaSlug)}`}>
              {capitalize(categoriaSlug)}
            </Link>
          </>
        )}
        <ChevronRightIcon />
        <span className={styles.breadcrumbCurrent}>{producto.nombre}</span>
      </nav>

      {/* Botón volver */}
      <button
        onClick={() => navigate(-1)}
        className={styles.backLink}
        type="button"
      >
        <ArrowLeftIcon size={13} />
        Volver
      </button>

      {/* Grid principal */}
      <div className={styles.detailGrid}>

        {/* ── Columna imagen ── */}
        <div className={styles.imageCol}>
          {/* Imagen Principal */}
          <div className={styles.imagePrimary}>
            {imagenActual ? (
              <img
                src={imagenActual}
                alt={producto.nombre}
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
            ) : (
              <div className={styles.noImageBox}>
                <PackageIcon size={52} />
                <span>Sin imagen disponible</span>
              </div>
            )}

            {/* Overlay agotado */}
            {!tieneStock && (
              <div className={styles.stockBadgeOver}>
                <span className="bg-red-600 text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider shadow">
                  Agotado
                </span>
              </div>
            )}
          </div>

          {/* 👈 NUEVO: Mini-Galería de imágenes (Thumbnails) */}
          {galeriaImagenes && galeriaImagenes.length > 1 && (
            <div className="flex gap-2 mt-2 overflow-x-auto pb-2 scrollbar-none">
              {galeriaImagenes.map((imgUrl, index) => (
                <button
                  key={`thumb-${index}`}
                  onClick={() => cambiarImagen(imgUrl)}
                  className={`flex-shrink-0 w-16 h-16 rounded-lg border-2 overflow-hidden transition-all ${
                    imagenActual === imgUrl 
                      ? 'border-red-500 shadow-md ring-2 ring-red-200' 
                      : 'border-gray-200 hover:border-gray-400'
                  }`}
                  type="button"
                  aria-label={`Ver imagen ${index + 1}`}
                >
                  <img 
                    src={imgUrl} 
                    alt={`${producto.nombre} - vista ${index + 1}`} 
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── Columna info ── */}
        <div className={styles.infoCol}>

          {/* Categoría */}
          {categoriaSlug && (
            <Link
              to={`/productos?cat=${encodeURIComponent(categoriaSlug)}`}
              className={styles.catBadge}
            >
              <CategoryIcon slug={categoriaSlug} size={11} />
              {capitalize(categoriaSlug)}
            </Link>
          )}

          {/* Título */}
          <h1 className={styles.title}>{producto.nombre}</h1>

          {/* Meta (ID y Marca) */}
          <div className={styles.metaRow}>
            <span className={styles.metaChip}>SKU #{producto.id}</span>
            {marcaNombre && (
              <span className={styles.metaChip}>Marca: {marcaNombre}</span>
            )}
          </div>

          {/* Precio */}
          <div className={styles.priceBlock}>
            <span className={styles.priceCurrency}>S/.</span>
            <span className={styles.priceValue}>{precio}</span>
          </div>

          {/* Stock */}
          <div className={styles.stockRow}>
            <span className={`${styles.stockDot} ${tieneStock ? styles.stockDotGreen : styles.stockDotRed}`} />
            <span className={`${styles.stockText} ${tieneStock ? styles.stockTextGreen : styles.stockTextRed}`}>
              {tieneStock ? 'En stock' : 'Agotado'}
            </span>
            {tieneStock && (
              <span className={styles.stockQty}>
                {stockCargando ? '(verificando stock...)' : '(' + stockDisponible + ' ' + (stockDisponible === 1 ? 'unidad disponible' : 'unidades disponibles') + ')'}
              </span>
            )}
          </div>

          <hr className={styles.divider} />

          {/* Descripción */}
          <div>
            <p className={styles.descLabel}>Descripción</p>
            {producto.descripcion ? (
              <p className={styles.descText}>{producto.descripcion}</p>
            ) : (
              <p className={styles.descEmpty}>Sin descripción disponible.</p>
            )}
          </div>

          <hr className={styles.divider} />

          {/* Selector de cantidad */}
          {tieneStock && (
            <div className={styles.qtyBlock}>
              <span className={styles.qtyLabel}>Cantidad</span>
              <div className={styles.qtyRow}>
                <button
                  className={styles.qtyBtn}
                  onClick={decrementar}
                  disabled={cantidad <= 1}
                  aria-label="Disminuir cantidad"
                  type="button"
                >
                  −
                </button>
                <span className={styles.qtyValue}>{cantidad}</span>
                <button
                  className={styles.qtyBtn}
                  onClick={incrementar}
                  disabled={cantidad >= stockMax}
                  aria-label="Aumentar cantidad"
                  type="button"
                >
                  +
                </button>
              </div>
            </div>
          )}

          {/* Botones CTA */}
          <div className={styles.ctaRow}>
            <button
              className={styles.btnAddCart}
              disabled={!tieneStock}
              type="button"
              onClick={() => {
                // Validar stock antes de agregar
                const prevCheck = JSON.parse(localStorage.getItem('yalu_carrito') || '[]');
                const enCarrito = prevCheck.find(i => i.id === producto.id)?.cantidad || 0;
                if (enCarrito + cantidad > stockMax) {
                  alert('Solo hay ' + stockMax + ' unidades disponibles. Ya tienes ' + enCarrito + ' en el carrito.');
                  return;
                }

                const item = {
                  id: producto.id,
                  nombre: producto.nombre,
                  precio: parseFloat(producto.precio),
                  imagen: imagenActual,
                  cantidad,
                  stockMax,
                };
                // Guardar en localStorage
                const prev = JSON.parse(localStorage.getItem('yalu_carrito') || '[]');
                const existe = prev.find(i => i.id === item.id);
                if (existe) {
                  existe.cantidad += cantidad;
                } else {
                  prev.push(item);
                }
                localStorage.setItem('yalu_carrito', JSON.stringify(prev));
                // Notificar al Web Component Angular
                // Notificar al ms-inventory
                notificarStockCarrito(producto.id, producto.nombre, cantidad);
                window.dispatchEvent(new CustomEvent('yalu:agregar-carrito', { detail: item }));
              }}
            >
              <CartIcon size={17} />
              {tieneStock ? 'Agregar al carrito' : 'No disponible'}
            </button>
 
            <button
              className={styles.btnWishlist}
              type="button"
              aria-label="Guardar en favoritos"
              onClick={() => {
                // TODO: conectar con lista de favoritos
                console.log('Favorito:', producto.id);
              }}
            >
              <HeartIcon size={17} />
            </button>
          </div>
 
        </div>
      </div>
    </div>
  );
};
 
export default ProductoDetalle;