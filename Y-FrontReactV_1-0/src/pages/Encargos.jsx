import { useState, useEffect } from 'react';
import { getTrabajos } from '../services/api';
import TrabajoCard from '../components/TrabajoCard';

const Encargos = () => {
  const [trabajos, setTrabajos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getTrabajos()
      .then(res => setTrabajos(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-gray-50 via-white to-gray-100/50">
      {/* Elementos decorativos de fondo */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-emerald-100/40 to-teal-50/20 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-amber-50/30 to-orange-100/20 blur-3xl" />
        <div 
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'radial-gradient(circle, #000 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
      </div>

      {/* Contenedor principal con padding reducido */}
      <div className="relative w-full px-4 md:px-6 xl:px-8 py-6 md:py-8">
        {/* Header compacto */}
        <div className="mb-6 md:mb-8">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
            <div className="space-y-2 animate-fade-in-up">
              <span className="inline-flex items-center gap-2 px-3 py-1 bg-white/80 backdrop-blur-sm rounded-full border border-gray-200/60 shadow-sm">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-xs font-semibold text-gray-500 tracking-widest uppercase">
                  Portafolio de Servicios
                </span>
              </span>

              <h2 className="text-2xl md:text-3xl xl:text-4xl font-bold text-gray-800 tracking-tight leading-tight">
                Trabajos Manuales
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-600">
                  {" "}& Encargos Personalizados
                </span>
              </h2>

              <p className="text-sm text-gray-500 max-w-2xl leading-relaxed">
                Descubre creaciones únicas hechas a mano con dedicación y maestría artesanal.
              </p>
            </div>

            {!loading && (
              <div className="flex items-center gap-2 px-3 py-2 bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200/60 shadow-sm animate-fade-in">
                <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
                <span className="text-sm font-medium text-gray-600">
                  {trabajos.length} {trabajos.length === 1 ? 'trabajo' : 'trabajos'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Grid de cards SIN efectos 3D */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="h-[280px] rounded-2xl bg-gradient-to-br from-gray-100 via-gray-50 to-white animate-pulse border border-gray-200/50"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <div className="flex h-full">
                  <div className="w-[220px] bg-gray-200/50" />
                  <div className="flex-1 p-6 space-y-3">
                    <div className="h-4 bg-gray-200 rounded-full w-3/4" />
                    <div className="space-y-2">
                      <div className="h-3 bg-gray-100 rounded-full w-full" />
                      <div className="h-3 bg-gray-100 rounded-full w-5/6" />
                    </div>
                    <div className="h-8 bg-gray-200 rounded-lg w-1/3 mt-auto ml-auto" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {trabajos.map((t, index) => (
              <div
                key={t.id}
                style={{
                  animation: `fadeInUp 0.5s ease ${index * 0.08}s both`,
                }}
              >
                <TrabajoCard trabajo={t} />
              </div>
            ))}
          </div>
        )}

        {/* Estado vacío */}
        {!loading && trabajos.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in">
            <div className="w-20 h-20 mb-4 rounded-full bg-gray-100 flex items-center justify-center">
              <svg className="w-10 h-10 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
            </div>
            <h3 className="text-base font-semibold text-gray-700 mb-1">No hay trabajos disponibles</h3>
            <p className="text-sm text-gray-500 max-w-md">
              Estamos preparando nuevas creaciones. ¡Vuelve pronto!
            </p>
          </div>
        )}
      </div>

      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        .animate-fade-in-up {
          animation: fadeInUp 0.6s ease both;
        }
        
        .animate-fade-in {
          animation: fadeIn 0.5s ease both;
        }
      `}</style>
    </div>
  );
};

export default Encargos;