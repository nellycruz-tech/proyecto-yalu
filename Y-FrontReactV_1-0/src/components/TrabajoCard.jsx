//src\components\TrabajoCard.jsx

import { Link } from 'react-router-dom';

const TrabajoCard = ({ trabajo }) => {
  const foto = trabajo.fotos?.[0]?.imagen_url || "/default-placeholder.jpg";

  const handleCotizar = (e) => {
    // Evita que el click en el botón de cotizar navegue al detalle del encargo
    e.preventDefault();
    e.stopPropagation();
    
    // Abre el enlace dinámico procesado por el backend en una pestaña nueva
    if (trabajo.whatsapp_link) {
      window.open(trabajo.whatsapp_link, "_blank", "noopener,noreferrer");
    } else {
      console.warn("WhatsApp link no disponible para este trabajo");
    }
  };

  return (
    <Link
      to={`/encargos/${trabajo.id}`}
      className="group flex flex-col md:flex-row bg-white rounded-2xl overflow-hidden w-full h-[300px] md:h-[260px] transition-all duration-300 border border-gray-100/80 hover:border-gray-200 hover:shadow-lg hover:shadow-gray-200/50 block"
    >
      {/* Imagen */}
      <div className="relative w-full md:w-[200px] h-[140px] md:h-full flex-shrink-0 overflow-hidden">
        <img
          className="w-full h-full object-cover"
          src={foto}
          alt={trabajo.titulo}
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900/20 via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:via-transparent md:to-gray-50/30" />
        
        {trabajo.categoria && (
          <span className="absolute top-3 left-3 px-2.5 py-1 bg-white/90 backdrop-blur-sm rounded-full text-[10px] font-semibold text-gray-500 tracking-wider uppercase shadow-sm">
            {trabajo.categoria}
          </span>
        )}
      </div>

      {/* Contenido */}
      <div className="flex flex-col justify-between flex-1 p-5">
        <div>
          <h5 className="text-base font-bold text-gray-800 tracking-tight leading-snug group-hover:text-gray-900 transition-colors duration-300 mb-2">
            {trabajo.titulo}
          </h5>
          <div className="w-full h-[2px] mb-3 rounded-full overflow-hidden">
            <div className="w-0 group-hover:w-full h-full bg-gradient-to-r from-gray-300 via-gray-400 to-gray-300 transition-all duration-500 ease-out rounded-full" />
          </div>
          <p className="text-sm text-gray-500 leading-relaxed line-clamp-3">
            {trabajo.descripcion}
          </p>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 pt-3">
          {trabajo.precio_desde && (
            <div className="flex flex-col">
              <span className="text-[10px] text-gray-400 uppercase tracking-wider">Desde</span>
              <span className="text-sm font-bold text-gray-700">S/. {parseFloat(trabajo.precio_desde).toFixed(2)}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleCotizar}
            className="relative ml-auto inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 bg-gray-50 rounded-xl border border-gray-200 overflow-hidden transition-all duration-300 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 hover:shadow-md"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
            </svg>
            <span className="text-xs font-semibold tracking-wide">Cotizar</span>
          </button>
        </div>
      </div>
    </Link>
  );
};

export default TrabajoCard;