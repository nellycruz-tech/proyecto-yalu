import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import ComentariosSection from '../components/ComentariosSection';
import { getTrabajo, getTrabajosRelacionados } from '../services/api';
import TrabajoCard from '../components/TrabajoCard';
import ToastContainer from "../components/ui/toast";

const EncargoDetalle = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [trabajo, setTrabajo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImageLoading, setIsImageLoading] = useState(true);
  const [relacionados, setRelacionados] = useState([]);
  const [toasts, setToasts] = useState([]); // 👈 NUEVO

  // 👇 REEMPLAZA la función emitirToast anterior
  const emitirToast = useCallback((tipo, msg) => {
    setToasts(prev => [...prev, { id: Date.now(), tipo, msg }]);
  }, []);

  const cerrarToast = useCallback((id) => { // 👈 NUEVO
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  useEffect(() => {
    let activo = true;

    getTrabajo(id)
      .then(res => {
        if (!activo) return;
        setTrabajo(res.data);
        return getTrabajosRelacionados(id);
      })
      .then(r => {
        if (!activo || !r) return;
        setRelacionados(r.data || []);
      })
      .catch((err) => {
        console.error(err);
        emitirToast('danger', 'Error al conectar con el servidor.');
      })
      .finally(() => {
        if (activo) setLoading(false);
      });

    return () => { activo = false; };
  }, [id, emitirToast]);

  const handleImageLoad = useCallback(() => setIsImageLoading(false), []);

  const navigateImage = useCallback((direction) => {
    if (!trabajo?.fotos?.length) return;
    setIsImageLoading(true);
    setActiveIndex((prevIdx) => {
      if (direction === 'prev') {
        return prevIdx === 0 ? trabajo.fotos.length - 1 : prevIdx - 1;
      }
      return prevIdx === trabajo.fotos.length - 1 ? 0 : prevIdx + 1;
    });
  }, [trabajo]);

  const openModal = useCallback(() => setIsModalOpen(true), []);
  const closeModal = useCallback(() => setIsModalOpen(false), []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeModal();
      if (e.key === 'ArrowLeft') navigateImage('prev');
      if (e.key === 'ArrowRight') navigateImage('next');
    };
    if (isModalOpen) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isModalOpen, navigateImage, closeModal]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100/50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" />
            <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-t-emerald-400/30 rounded-full animate-ping" />
          </div>
          <p className="text-gray-500 font-medium">Cargando trabajo...</p>
        </div>
      </div>
    );
  }

  if (!trabajo) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100/50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-20 h-20 mx-auto rounded-full bg-gray-100 flex items-center justify-center">
            <svg className="w-10 h-10 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-700">Trabajo no encontrado</h3>
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 bg-white/80 backdrop-blur-sm rounded-full border border-gray-200/60 shadow-sm text-sm font-medium text-gray-600 hover:text-emerald-600 transition-colors"
          >
            ← Volver al portafolio
          </button>
        </div>
      </div>
    );
  }

  const fotoActual = trabajo.fotos?.[activeIndex]?.imagen_url;

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-gray-50 via-white to-gray-100/50">

      <ToastContainer toasts={toasts} onClose={cerrarToast} />

      {/* Fondos Decorativos */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-emerald-100/40 to-teal-50/20 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-amber-50/30 to-orange-100/20 blur-3xl" />
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle, #000 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">

        <button onClick={() => navigate(-1)} className="group inline-flex items-center gap-2 mb-6 px-4 py-2 bg-white/80 backdrop-blur-sm rounded-full border border-gray-200/60 shadow-sm hover:shadow-md hover:border-emerald-200/60 transition-all duration-300">
          <svg className="w-4 h-4 text-gray-500 group-hover:text-emerald-600 transition-colors group-hover:-translate-x-0.5 duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          <span className="text-sm font-medium text-gray-600 group-hover:text-gray-800">Volver al portafolio</span>
        </button>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start mb-12">

          {/* COLUMNA IZQUIERDA: Carrusel */}
          <div className="lg:col-span-5 space-y-4 animate-fade-in-up">
            <div className="relative aspect-square sm:aspect-[4/3] md:aspect-square bg-gray-900 rounded-2xl overflow-hidden shadow-md border border-gray-200/50 group">
              {isImageLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-50 z-10">
                  <div className="w-8 h-8 rounded-full border-3 border-emerald-100 border-t-emerald-500 animate-spin" />
                </div>
              )}
              {fotoActual && (
                <img
                  key={activeIndex}
                  src={fotoActual}
                  alt={`${trabajo.titulo} - Vista ${activeIndex + 1}`}
                  className={`w-full h-full object-cover cursor-zoom-in transition-all duration-500 hover:scale-103 animate-carousel-slide ${isImageLoading ? 'opacity-0' : 'opacity-100'}`}
                  onLoad={handleImageLoad}
                  onClick={openModal}
                />
              )}
              {trabajo.fotos?.length > 1 && (
                <>
                  <button onClick={() => navigateImage('prev')} className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 shadow-md flex items-center justify-center text-gray-700 hover:bg-emerald-600 hover:text-white transition-all duration-200 opacity-0 group-hover:opacity-100 z-10">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" /></svg>
                  </button>
                  <button onClick={() => navigateImage('next')} className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 shadow-md flex items-center justify-center text-gray-700 hover:bg-emerald-600 hover:text-white transition-all duration-200 opacity-0 group-hover:opacity-100 z-10">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" /></svg>
                  </button>
                </                >
              )}
              {trabajo.fotos?.length > 1 && (
                <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-sm flex gap-1.5 z-10">
                  {trabajo.fotos.map((_, idx) => (
                    <button key={idx} onClick={() => { setIsImageLoading(true); setActiveIndex(idx); }}
                      className={`h-1.5 rounded-full transition-all duration-300 ${idx === activeIndex ? 'w-4 bg-emerald-400' : 'w-1.5 bg-white/60'}`} />
                  ))}
                </div>
              )}
              <div className="absolute top-3 left-3 pointer-events-none z-10">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-white/95 backdrop-blur-sm rounded-full text-[11px] font-bold text-emerald-700 shadow-sm border border-emerald-100">Hecho a mano</span>
              </div>
            </div>

            {trabajo.fotos?.length > 1 && (
              <div className="grid grid-cols-5 gap-2">
                {trabajo.fotos.map((f, i) => (
                  <button key={i} onClick={() => { if (i !== activeIndex) { setIsImageLoading(true); setActiveIndex(i); } }}
                    className={`aspect-square rounded-lg overflow-hidden border-2 transition-all duration-200 ${activeIndex === i ? 'border-emerald-500 shadow-sm ring-2 ring-emerald-100' : 'border-transparent opacity-60 hover:opacity-100'}`}>
                    <img src={f.imagen_url} alt={`Miniatura ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* COLUMNA DERECHA */}
          <div className="lg:col-span-7 flex flex-col justify-between h-full animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <div>
              <div className="space-y-2 mb-4">
                <span className="inline-flex items-center gap-2 text-xs font-bold text-emerald-600 tracking-widest uppercase">
                  <span className="w-6 h-px bg-emerald-400" />
                  Detalle del encargo
                </span>
                <h1 className="text-2xl md:text-3xl lg:text-4xl font-extrabold text-gray-800 tracking-tight">{trabajo.titulo}</h1>
              </div>

              <div className="prose prose-gray max-w-none mb-6">
                <p className="text-gray-600 leading-relaxed text-sm md:text-base whitespace-pre-line">{trabajo.descripcion}</p>
              </div>

              {trabajo.productos_usados && trabajo.productos_usados.length > 0 && (
                <div className="bg-gray-50/50 p-4 rounded-xl border border-gray-100 mb-6 animate-fade-in">
                  <h4 className="text-sm font-bold text-gray-800 mb-3 flex items-center gap-2">
                    <svg className="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                    Productos utilizados:
                  </h4>
                  <ul className="space-y-2">
                    {trabajo.productos_usados.map((prod) => (
                      <li key={prod.id}>
                        <Link to={`/productos/${prod.id}`} className="group flex items-center gap-2 text-sm text-gray-600 hover:text-emerald-700 transition-colors duration-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 group-hover:bg-emerald-600" />
                          <span className="group-hover:underline">{prod.nombre}</span>
                          <span className="ml-auto text-[10px] text-gray-400 font-medium px-2 py-0.5 bg-white border border-gray-200 rounded">S/. {parseFloat(prod.precio).toFixed(2)}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="flex items-center gap-3 p-3 bg-white/60 backdrop-blur-sm rounded-xl border border-gray-200/50">
                  <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  </div>
                  <div>
                    <span className="block text-[11px] text-gray-400 font-medium">Entrega</span>
                    <span className="block text-xs font-bold text-gray-700">A convenir</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-white/60 backdrop-blur-sm rounded-xl border border-gray-200/50">
                  <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>
                  </div>
                  <div>
                    <span className="block text-[11px] text-gray-400 font-medium">Calidad</span>
                    <span className="block text-xs font-bold text-gray-700">100% Artesanal</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-4 mt-4">
              <a
                href={trabajo.whatsapp_link}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold text-base shadow-md shadow-emerald-500/20 hover:shadow-lg hover:shadow-emerald-500/25 hover:scale-[1.01] active:scale-[0.99] transition-all duration-300 overflow-hidden"
              >
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/15 to-transparent" />
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.006c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413" />
                </svg>
                <span>Cotizar por WhatsApp</span>
                <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </a>
              <p className="text-center text-[11px] text-gray-400 mt-2.5">Respuesta garantizada en menos de 24 horas</p>
            </div>
          </div>
        </div>
      </div>

      {/* SECCIÓN ADICIONAL */}
      <div className="max-w-4xl mx-auto space-y-8 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
        {relacionados.length > 0 && (
          <div className="mb-12">
            <h3 className="text-xl font-bold text-gray-800 mb-6">Otros trabajos que te podrían gustar</h3>
            <div className="grid md:grid-cols-2 gap-4">
              {relacionados.map(item => <TrabajoCard key={item.id} trabajo={item} />)}
            </div>
          </div>
        )}
        <ComentariosSection objectId={trabajo.id} contentType={21} emitirToast={emitirToast} />
      </div>

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 animate-fade-in" onClick={closeModal}>
          <div className="absolute inset-0 bg-black/95 backdrop-blur-md" />
          <div className="relative w-full h-full flex items-center justify-center p-4">
            <button onClick={closeModal} className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm flex items-center justify-center text-white transition-all hover:scale-105">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            {trabajo.fotos?.length > 1 && (
              <div className="absolute top-4 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-sm text-white text-xs font-semibold">
                {activeIndex + 1} / {trabajo.fotos.length}
              </div>
            )}
            <div className="relative max-w-5xl max-h-[85vh] w-full h-full flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
              <img key={activeIndex} src={fotoActual} alt={trabajo.titulo} className="max-w-full max-h-full object-contain rounded-xl shadow-2xl animate-carousel-slide" />
            </div>
            {trabajo.fotos?.length > 1 && (
              <>
                <button onClick={(e) => { e.stopPropagation(); navigateImage('prev'); }} className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm flex items-center justify-center text-white transition-all hover:scale-105">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                </button>
                <button onClick={(e) => { e.stopPropagation(); navigateImage('next'); }} className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm flex items-center justify-center text-white transition-all hover:scale-105">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                </button>
              </>
            )}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/50 text-xs flex items-center gap-3">
              <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 rounded bg-white/10">ESC</kbd> cerrar</span>
              {trabajo.fotos?.length > 1 && (
                <>
                  <span className="w-1 h-1 rounded-full bg-white/20" />
                  <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 rounded bg-white/10">←</kbd> <kbd className="px-1.5 py-0.5 rounded bg-white/10">→</kbd> navegar</span>
                </                >
              )}
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes carouselSlide { from { opacity: 0.6; transform: scale(0.99); } to { opacity: 1; transform: scale(1); } }
        .animate-fade-in-up { animation: fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) both; }
        .animate-fade-in { animation: fadeIn 0.25s ease both; }
        .animate-carousel-slide { animation: carouselSlide 0.3s ease-out both; }
      `}</style>
    </div>
  );
};

export default EncargoDetalle;