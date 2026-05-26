//src/layouts/CategoryBar.jsx

import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getCategorias } from '../services/api';

// Mapa de íconos SVG por nombre de categoría (fallback al ícono genérico)
const CategoryIcon = ({ slug, size = 13 }) => {
  const icons = {
    utiles: ( // Útiles Escolares
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="2" x2="22" y2="6" /><path d="M7.5 20.5 19 9l-4-4L3.5 16.5 2 22z" />
      </svg>
    ),
    oficina: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
      </svg>
    ),
    arte: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="13.5" cy="6.5" r=".5" /><circle cx="17.5" cy="10.5" r=".5" /><circle cx="8.5" cy="7.5" r=".5" /><circle cx="6.5" cy="12.5" r=".5" />
        <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
      </svg>
    ),
    tecnologia: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" />
      </svg>
    ),
    libros: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </svg>
    ),
    juguetes: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="6" y1="5" x2="6" y2="19" /><line x1="18" y1="5" x2="18" y2="19" /><line x1="2" y1="12" x2="22" y2="12" />
        <line x1="6" y1="19" x2="18" y2="19" /><line x1="6" y1="5" x2="18" y2="5" />
      </svg>
    ),
    regalos: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 12 20 22 4 22 4 12" /><rect x="2" y="7" width="20" height="5" />
        <line x1="12" y1="22" x2="12" y2="7" />
        <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
        <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
      </svg>
    ),
    default: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" />
      </svg>
    ),
  };

  // Detecta el ícono por el slug o el nombre
  const key = Object.keys(icons).find((k) => slug?.toLowerCase().includes(k)) || 'default';
  return icons[key];
};

/**
 * Barra de categorías de Yalú.
 * Carga las categorías dinámicamente desde /api/catalogo/categorias/.
 * Resalta la categoría activa según el query param ?cat=.
 */
const CategoryBar = () => {
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const catActiva = searchParams.get('cat');

  useEffect(() => {
    getCategorias()
      .then((res) => {
        // Soporta respuesta paginada (results) o lista directa
        const data = res.data?.results ?? res.data;
        setCategorias(Array.isArray(data) ? data : []);
      })
      .catch(() => setCategorias([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <nav className="bg-gray-900 w-full border-t border-gray-800">
      <div className="w-full px-4 md:px-6 flex items-center gap-1 py-0 overflow-x-auto scrollbar-none">

        {/* Todos los productos */}
        <Link
          to="/productos"
          className={`flex items-center gap-1.5 px-3.5 py-3 text-sm font-medium whitespace-nowrap transition-all
            border-b-2 ${!catActiva
              ? 'border-red-500 text-white'
              : 'border-transparent text-gray-400 hover:text-white hover:border-gray-600'
            }`}
        >
          Todos
        </Link>

        {/* Skeleton mientras carga */}
        {loading &&
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-4 w-20 rounded bg-gray-700 animate-pulse mx-2 my-3 shrink-0" />
          ))
        }

        {/* Categorías desde API */}
        {!loading &&
          categorias.map((cat) => {
            // Usa `slug` si existe, sino `id` como fallback para el query param
            const catKey = cat.nombre;
            const isActive = catActiva === catKey;

            return (
              <Link
                key={cat.id}
                to={`/productos?cat=${encodeURIComponent(catKey)}`}
                className={`flex items-center gap-1.5 px-3.5 py-3 text-sm font-medium whitespace-nowrap
                  transition-all border-b-2 shrink-0
                  ${isActive
                    ? 'border-red-500 text-white'
                    : 'border-transparent text-gray-400 hover:text-white hover:border-gray-600'
                  }`}
              >
                <CategoryIcon slug={catKey} size={14} />
                {cat.nombre}
              </Link>
            );
          })
        }
      </div>
    </nav>
  );
};

export default CategoryBar;
