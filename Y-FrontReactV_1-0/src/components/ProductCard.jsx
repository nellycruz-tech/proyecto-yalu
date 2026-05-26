  import { useState } from 'react';
  import { Link } from 'react-router-dom';
  import PropTypes from 'prop-types';

  const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

  // ─── Toast interno del componente ───────────────────────────────────────────
  const Toast = ({ visible, nombre }) => (
    <div
      className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[999] transition-all duration-300 ease-out ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
      }`}
    >
      <div className="flex items-center gap-2.5 bg-gray-900 text-white text-sm font-medium px-4 py-3 rounded-2xl shadow-xl">
        <span className="text-lg">🛒</span>
        <span><strong className="text-red-400">{nombre}</strong> agregado al carrito</span>
      </div>
    </div>
  );

  // ─── Íconos ─────────────────────────────────────────────────────────────────
  const CategoryIcon = ({ slug, nombre, size = 12 }) => {
    const icons = {
      utiles: (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="2" x2="22" y2="6" /><path d="M7.5 20.5 19 9l-4-4L3.5 16.5 2 22z" /></svg>),
      oficina: (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>),
      arte: (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="13.5" cy="6.5" r=".5" /><circle cx="17.5" cy="10.5" r=".5" /><circle cx="8.5" cy="7.5" r=".5" /><circle cx="6.5" cy="12.5" r=".5" /><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" /></svg>),
      tecnologia: (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" /></svg>),
      cuadernos: (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>),
      libros: (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>),
      default: (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" /></svg>),
    };
    const key = Object.keys(icons).find((k) => `${slug||''} ${nombre||''}`.toLowerCase().includes(k)) || 'default';
    return icons[key];
  };

  const PackageIcon = () => (
    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="16.5" y1="9.4" x2="7.5" y2="4.21" />
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  );

  const CartPlusIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
      <line x1="17" y1="9" x2="17" y2="15" /><line x1="14" y1="12" x2="20" y2="12" />
    </svg>
  );

  // ─── Helper carrito ──────────────────────────────────────────────────────────
  const agregarAlCarrito = (producto) => {
    try {
      const items = JSON.parse(localStorage.getItem('yalu_carrito') || '[]');
      const idx   = items.findIndex((i) => i.id === producto.id);
      if (idx >= 0) {
        items[idx].cantidad += 1;
      } else {
        items.push({
          id:      producto.id,
          nombre:  producto.nombre,
          precio:  parseFloat(producto.precio || 0),
          imagen:  producto.imagen || null,
          cantidad: 1,
        });
      }
      localStorage.setItem('yalu_carrito', JSON.stringify(items));
      window.dispatchEvent(new CustomEvent('yalu:carrito-sync'));
    } catch (err) {
      console.error('[Carrito] Error al agregar:', err);
    }
  };

  // ─── Componente principal ────────────────────────────────────────────────────
  const ProductCard = ({ producto, animationDelay = 0 }) => {
    const [toastVisible, setToastVisible] = useState(false);
    const [agregado, setAgregado]         = useState(false);

    const getImageUrl = (url) => {
      if (!url) return null;
      if (url.startsWith('http')) return url;
      return `${BASE_URL}${url}`;
    };

    const imageUrl    = getImageUrl(producto.imagen);
    const tieneStock  = producto.stock == null || producto.stock > 0;
    const precio      = parseFloat(producto.precio || 0).toFixed(2);
    const detailUrl   = `/productos/${producto.id}`;
    const categoriaNombre = producto.categoria?.nombre || '';
    const categoriaSlug   = producto.categoria?.slug   || '';

    const handleAgregar = (e) => {
      // Evitar que el click navegue al detalle
      e.preventDefault();
      e.stopPropagation();

      if (!tieneStock) return;

      agregarAlCarrito(producto);

      // Feedback visual en el botón
      setAgregado(true);
      setTimeout(() => setAgregado(false), 1500);

      // Toast
      setToastVisible(true);
      setTimeout(() => setToastVisible(false), 2500);
    };

    return (
      <>
        <Toast visible={toastVisible} nombre={producto.nombre} />

        <Link
          to={detailUrl}
          className="product-card block bg-white rounded-2xl overflow-hidden border border-gray-100 fade-in flex flex-col
                    transition-all duration-300 ease-out transform hover:-translate-y-1.5 hover:scale-[1.015] hover:shadow-lg hover:border-gray-200 cursor-pointer group"
          style={{ animationDelay: `${animationDelay}ms` }}
        >
          {/* Imagen */}
          <div className="relative aspect-square bg-gray-50 overflow-hidden m-2 rounded-xl">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={producto.nombre}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
                <PackageIcon />
              </div>
            )}

            {!tieneStock && (
              <div className="absolute inset-0 bg-black/25 backdrop-blur-sm flex items-center justify-center">
                <span className="bg-red-600/95 text-white text-[10px] font-bold px-3 py-1.5 rounded-full uppercase tracking-wider shadow-sm">
                  Agotado
                </span>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="px-3.5 pb-4 pt-1 flex flex-col flex-1">
            {categoriaNombre && (
              <div className="inline-flex items-center gap-1.5 text-gray-500 font-medium text-[10px] uppercase tracking-wider mb-1.5 bg-gray-50 border border-gray-100/70 w-max px-2.5 py-0.5 rounded-md">
                <CategoryIcon slug={categoriaSlug} nombre={categoriaNombre} size={11} />
                <span className="truncate max-w-[130px]">{categoriaNombre}</span>
              </div>
            )}

            <h3 className="text-sm font-semibold leading-tight mb-1 line-clamp-1 text-gray-800 group-hover:text-red-600 transition-colors duration-200">
              {producto.nombre}
            </h3>

            {producto.descripcion ? (
              <p className="text-xs text-gray-400 font-normal leading-normal mb-3 line-clamp-2 min-h-[2.8em]">
                {producto.descripcion}
              </p>
            ) : (
              <div className="min-h-[2.8em] mb-3" />
            )}

            {/* Precio + botón */}
            <div className="flex items-center justify-between mt-auto pt-1 border-t border-gray-50 gap-1">
              <div className="flex items-baseline gap-0.5 min-w-0">
                <span className="text-[11px] font-bold text-red-600">S/.</span>
                <span className="text-sm font-bold text-red-600 truncate">{precio}</span>
              </div>

              {tieneStock ? (
                <button
                  onClick={handleAgregar}
                  className={`flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1.5 rounded-lg transition-all duration-200 ${
                    agregado
                      ? 'border border-green-500 text-green-600 scale-95'
                      : 'border border-red-600 text-red-600 hover:bg-red-600 hover:text-white active:scale-95'
                  }`}
                >
                  <CartPlusIcon />
                  {agregado ? '¡Listo!' : 'Agregar'}
                </button>
              ) : (
                <span className="text-[10px] font-semibold text-red-600 bg-red-50/60 border border-red-100 px-2 py-0.5 rounded-md">
                  Agotado
                </span>
              )}
            </div>
          </div>
        </Link>
      </>
    );
  };

  ProductCard.propTypes = {
    producto: PropTypes.shape({
      id:          PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
      nombre:      PropTypes.string.isRequired,
      descripcion: PropTypes.string,
      precio:      PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
      stock:       PropTypes.number,
      imagen:      PropTypes.string,
      categoria:   PropTypes.shape({
        nombre: PropTypes.string,
        slug:   PropTypes.string,
      }),
    }).isRequired,
    animationDelay: PropTypes.number,
  };

  export default ProductCard;