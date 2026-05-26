// src/layouts/Header.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import PropTypes from 'prop-types';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { HeaderRegionSelector } from '../components/HeaderRegionSelector';
import { obtenerOSetearInvitado } from '../utils/guestManager';
import { t } from '../utils/i18n';
import { buscarProductos } from '../services/api';

const Icon = React.memo(({ name, size = 16, className = '' }) => {
  const icons = {
    'map-pin': (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    ),
    user: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
    'shopping-cart': (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
        <circle cx="9" cy="21" r="1" />
        <circle cx="20" cy="21" r="1" />
        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
      </svg>
    ),
    'book-open': (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      </svg>
    ),
    search: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
    ),
    home: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
    portfolio: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
        <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
      </svg>
    ),
    settings: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    ),
    'log-out': (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <polyline points="16 17 21 12 16 7" />
        <line x1="21" y1="12" x2="9" y2="12" />
      </svg>
    ),
    'log-in': (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
        <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h4" />
        <polyline points="10 17 15 12 10 7" />
        <line x1="15" y1="12" x2="3" y2="12" />
      </svg>
    )
  };

  return icons[name] || null;
});

const Header = ({ user = null, cartCount = 0, onLogout, openAuthModal }) => {
  const [searchParams] = useSearchParams();

  const [searchTerm, setSearchTerm] = useState(
    () => searchParams.get('search') || ''
  );

  const [currentLang, setCurrentLang] = useState('es');
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);

  // ESTADOS DEL BUSCADOR
  const [sugerencias, setSugerencias] = useState([]);
  const [populares, setPopulares] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [buscando, setBuscando] = useState(false);
  
  // ESTADO DEL DESPLEGABLE DE PERFIL
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const navigate = useNavigate();
  const initialized = useRef(false);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const sincronizarIdiomaHeader = useCallback(() => {
    const sesion = obtenerOSetearInvitado();
    setCurrentLang(sesion?.idioma || 'es');
  }, []);

  useEffect(() => {
    if (!initialized.current) {
      sincronizarIdiomaHeader();
      initialized.current = true;
    }

    window.addEventListener('yalu_session_updated', sincronizarIdiomaHeader);
    return () => window.removeEventListener('yalu_session_updated', sincronizarIdiomaHeader);
  }, [sincronizarIdiomaHeader]);

  const abrirCarrito = useCallback((e) => {
    e.preventDefault();
    console.log('🛒 Click carrito - disparando evento');
    window.dispatchEvent(new CustomEvent('yalu:abrir-carrito'));
  }, []);

  const handleSearch = useCallback(
    (e) => {
      if (e) e.preventDefault();
      const trimmed = searchTerm.trim();

      if (trimmed) {
        setShowSuggestions(false);
        navigate(`/productos?search=${encodeURIComponent(trimmed)}`);
      }
    },
    [navigate, searchTerm]
  );

  useEffect(() => {
    if (searchTerm.trim().length === 0) {
      const fetchPopulares = async () => {
        try {
          const res = await buscarProductos('sugerencias_populares/', 0);
          const results = res.data?.results ?? res.data ?? [];
          setPopulares(results);
        } catch (err) {
          console.error("Error al cargar populares", err);
        }
      };
      fetchPopulares();
    }
  }, [searchTerm]);

  useEffect(() => {
    if (searchTerm.trim().length < 2) {
      return;
    }

    const delay = setTimeout(async () => {
      try {
        setBuscando(true);
        const res = await buscarProductos(searchTerm, 9);
        const results = res.data?.results ?? res.data ?? [];
        setSugerencias(results.slice(0, 9));
        setShowSuggestions(true);
      } catch (error) {
        console.error('Error en búsqueda rápida:', error);
      } finally {
        setBuscando(false);
      }
    }, 800);

    return () => clearTimeout(delay);
  }, [searchTerm]);

  const sugerenciasFiltradas = searchTerm.trim().length < 2 ? [] : sugerencias;

  const handleLoginClick = (e) => {
    e.preventDefault();
    setShowProfileMenu(false);
    if (isMobile) navigate('/login');
    else openAuthModal?.('login');
  };

  const handleRegisterClick = (e) => {
    e.preventDefault();
    setShowProfileMenu(false);
    if (isMobile) navigate('/registro');
    else openAuthModal?.('register');
  };

  return (
    <header className="bg-white sticky top-0 z-50 shadow-sm w-full">
      <div className="w-full px-4 md:px-6">

        {/* TOP BAR REESTRUCTURADA CON TAMAÑOS MÁS GRANDES Y PAREJOS (text-base) */}
        <div className="flex items-center justify-between py-2.5 text-sm text-gray-600 border-b border-gray-100">
          <div className="flex items-center gap-5">
            <div className="flex items-center gap-2 border-r border-gray-200 pr-4 font-medium">
              <Icon name="map-pin" size={15} className="text-gray-500" />
              <span>{t('header.envios', currentLang)}</span>
            </div>
            
            {/* ENLACES DIRECTOS TAMAÑO CONFIGURADO A text-base */}
            <nav className="hidden sm:flex items-center gap-5 font-semibold">
              <Link to="/" className="flex items-center gap-1.5 hover:text-red-600 transition-colors">
                <Icon name="home" size={15} />
                Inicio
              </Link>
              <Link to="/productos" className="flex items-center gap-1.5 hover:text-red-600 transition-colors">
                <Icon name="book-open" size={15} />
                Catálogo
              </Link>
              <Link to="/encargos" className="flex items-center gap-1.5 hover:text-red-600 transition-colors">
                <Icon name="portfolio" size={15} />
                Encargos
              </Link>
            </nav>
          </div>

          {/* ÁREA DE SALUDO TOTALMENTE PAREJA EN TAMAÑO text-base */}
          <div className="flex items-center gap-3 font-medium">
            {user && (
              <span className="flex items-center gap-1.5">
                <Icon name="user" size={15} className="text-gray-500" />
                {t('header.hola', currentLang)},
                <strong className="text-gray-900 ml-0.5 font-bold">
                  {user.displayName || user.nombres || 'Usuario'}
                </strong>
              </span>
            )}
            {!user && user?.id && (
              <span className="italic text-gray-400">
                {`Invitado: ${user.id.split('-')[1]}`}
              </span>
            )}
          </div>
        </div>

        {/* MAIN HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-3">

          <Link to="/" className="flex items-center gap-2">
            <div className="w-11 h-11 bg-red-600 rounded-xl flex items-center justify-center">
              <Icon name="book-open" size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Librería Bazar Yalú</h1>
              <p className="text-[10px] text-gray-400 uppercase">
                {t('header.bazarFav', currentLang)}
              </p>
            </div>
          </Link>

          {/* BUSCADOR */}
          <form onSubmit={handleSearch} className="flex-1 relative">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <Icon name="search" size={17} />
              </span>

              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                onFocus={() => {
                  if (populares.length > 0 || sugerenciasFiltradas.length > 0 || searchTerm.length > 0) {
                    setShowSuggestions(true);
                  }
                }}
                placeholder={t('header.placeholderBuscar', currentLang)}
                className="w-full pl-10 pr-24 py-3 border rounded-full text-sm focus:outline-hidden focus:border-red-600"
              />

              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-red-600 text-white px-5 py-2 rounded-full text-sm font-semibold hover:bg-red-700 transition-colors"
              >
                {t('header.btnBuscar', currentLang)}
              </button>

              {showSuggestions && (
                <div className="absolute top-full left-0 w-full mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-[60] max-h-[80vh] overflow-y-auto">
                  {buscando ? (
                    <div className="p-10 flex justify-center">
                      <button type="button" className="inline-flex items-center text-gray-600 bg-gray-50 border border-gray-200 shadow-xs font-medium rounded-lg text-sm px-4 py-2.5">
                        <svg className="w-4 h-4 text-gray-500 animate-spin fill-red-600 me-2" viewBox="0 0 100 101" fill="none">
                          <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor" />
                          <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill" />
                        </svg>
                        Pera mijo...
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-[200px_1fr] divide-x divide-gray-100">
                      {/* COLUMNA IZQUIERDA DINÁMICA */}
                      <div className="p-4 bg-gray-50/50">
                        <h3 className="text-xs font-bold text-gray-400 uppercase mb-3 px-2">
                          {searchTerm.trim().length > 0 ? "Resultados:" : "Lo más buscado:"}
                        </h3>

                        {(searchTerm.trim().length > 0 ? sugerenciasFiltradas : populares).length > 0 ? (
                          <ul className="space-y-2">
                            {(searchTerm.trim().length > 0 ? sugerenciasFiltradas : populares).map((item) => (
                              <li key={item.id || item.termino || item}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const valorTermino = item.termino || item.nombre || item;
                                    setSearchTerm(valorTermino);
                                    setShowSuggestions(false);
                                    navigate(`/productos?search=${encodeURIComponent(valorTermino)}`);
                                  }}
                                  className="text-xs font-medium text-gray-700 hover:text-red-600 transition-colors w-full text-left px-2 py-1 rounded hover:bg-white block truncate"
                                >
                                  🔥 {item.termino || item.nombre || item}
                                </button>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <div className="text-xs text-gray-400 italic px-2">
                            Sin tendencias...
                          </div>
                        )}
                      </div>

                      {/* COLUMNA DERECHA */}
                      <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-2 max-h-[420px] overflow-y-auto">
                        {sugerenciasFiltradas.length > 0 ? (
                          sugerenciasFiltradas.map((prod) => (
                            <Link
                              key={prod.id}
                              to={`/productos/${prod.id}`}
                              onClick={() => setShowSuggestions(false)}
                              className="flex items-center gap-4 p-3 hover:bg-gray-50 transition-colors border border-gray-100 rounded-lg group"
                            >
                              <div className="w-16 h-16 flex-shrink-0">
                                <img
                                  src={prod.imagen || '/placeholder.png'}
                                  alt={prod.nombre}
                                  className="w-full h-full object-cover rounded-lg border border-gray-100"
                                />
                              </div>

                              <div className="flex flex-col justify-center min-w-0">
                                <h5 className="text-sm font-semibold text-gray-900 group-hover:text-red-600 truncate">
                                  {prod.nombre}
                                </h5>
                                <p className="text-sm font-bold text-red-600 mt-0.5">
                                  S/. {parseFloat(prod.precio).toFixed(2)}
                                </p>
                                <span className="text-[10px] text-gray-400 mt-1 uppercase tracking-wider font-medium">
                                  Ver producto
                                </span>
                              </div>
                            </Link>
                          ))
                        ) : (
                          <p className="col-span-full p-10 text-center text-gray-400">
                            {searchTerm.trim().length === 0
                              ? "Escribe algo para ver resultados específicos."
                              : "No encontramos productos."}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </form>

          {/* ACCIONES DERECHA */}
          <div className="flex items-center gap-4">
            <ErrorBoundary>
              <HeaderRegionSelector />
            </ErrorBoundary>

            {/* MENÚ DESPLEGABLE DE PERFIL */}
            <div className="relative" ref={profileMenuRef}>
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex flex-col items-center hover:text-red-600 transition-colors"
                aria-label="Menú de usuario"
              >
                <Icon name="user" size={22} />
                <span className="text-[10px]">Perfil</span>
              </button>

              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  {user ? (
                    <>
                      <div className="px-4 py-2 border-b border-gray-50">
                        <p className="text-[10px] text-gray-400 uppercase font-bold">Cuenta</p>
                        <p className="text-xs font-semibold text-gray-700 truncate">
                          {user.displayName || user.email}
                        </p>
                      </div>
                      <Link
                        to="/configuracion"
                        onClick={() => setShowProfileMenu(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-red-600 transition-colors"
                      >
                        <Icon name="settings" size={14} />
                        Configuración
                      </Link>
                      <button
                        onClick={() => {
                          setShowProfileMenu(false);
                          onLogout();
                        }}
                        className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors border-t border-gray-50 mt-1"
                      >
                        <Icon name="log-out" size={14} />
                        Cerrar Sesión
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={handleLoginClick}
                        className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-red-600 transition-colors text-left"
                      >
                        <Icon name="log-in" size={14} />
                        {t('header.iniciarSesion', currentLang)}
                      </button>
                      <button
                        onClick={handleRegisterClick}
                        className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-red-600 transition-colors text-left"
                      >
                        <Icon name="user" size={14} />
                        {t('header.registrarse', currentLang)}
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* CARRITO */}
            <button
              onClick={abrirCarrito}
              className="flex flex-col items-center relative hover:text-red-600 transition-colors"
              aria-label="Abrir carrito"
            >
              <Icon name="shopping-cart" size={22} />
              <span className="text-[10px]">{t('header.carrito', currentLang)}</span>

              {/* BADGE CON CONTADOR */}
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 shadow-sm">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};

Header.propTypes = {
  user: PropTypes.shape({
    displayName: PropTypes.string,
    email: PropTypes.string,
    nombres: PropTypes.string,
    id: PropTypes.string,
  }),
  cartCount: PropTypes.number,
  onLogout: PropTypes.func,
  openAuthModal: PropTypes.func,
};

export default Header;