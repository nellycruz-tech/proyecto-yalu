import { Link } from 'react-router-dom';

const FacebookIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
  </svg>
);

const InstagramIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
  </svg>
);

const BookOpenIcon = () => (
  <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
  </svg>
);

/**
 * Footer principal de Yalú.
 * Estático con links de navegación y redes sociales.
 */
const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-gray-400 w-full mt-auto">
      <div className="w-full px-4 md:px-6 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 text-sm">

          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-3">
              <div className="w-11 h-11 bg-red-600 rounded-xl flex items-center justify-center shadow">
                <BookOpenIcon />
              </div>
              <span className="text-white font-bold text-base">Librería Bazar Yalú</span>
            </Link>
            <p className="leading-relaxed text-gray-500">
              Tu librería y bazar de confianza. Todo lo que necesitas en un solo lugar.
            </p>
          </div>

          {/* Categorías */}
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">Categorías</h4>
            <ul className="space-y-2">
              {[
                { label: 'Útiles Escolares', cat: 'utiles' },
                { label: 'Oficina', cat: 'oficina' },
                { label: 'Arte y Manualidades', cat: 'arte' },
                { label: 'Libros', cat: 'libros' },
                { label: 'Tecnología', cat: 'tecnologia' },
                { label: 'Juguetes', cat: 'juguetes' },
              ].map(({ label, cat }) => (
                <li key={cat}>
                  <Link
                    to={`/productos?cat=${cat}`}
                    className="hover:text-white transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Ayuda */}
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">Ayuda</h4>
            <ul className="space-y-2">
              {[
                { label: 'Centro de ayuda', to: '/ayuda' },
                { label: 'Envíos', to: '/envios' },
                { label: 'Devoluciones', to: '/devoluciones' },
                { label: 'Términos y condiciones', to: '/terminos' },
              ].map(({ label, to }) => (
                <li key={to}>
                  <Link to={to} className="hover:text-white transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Redes */}
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">Síguenos</h4>
            <div className="flex gap-2 mb-4">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center
                  hover:bg-red-600 transition-colors text-white"
              >
                <FacebookIcon />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center
                  hover:bg-red-600 transition-colors text-white"
              >
                <InstagramIcon />
              </a>
            </div>
            <p className="text-gray-500 leading-relaxed">
              ¿Tienes dudas?<br />
              <a href="mailto:hola@yalu.pe" className="text-red-400 hover:text-red-300 transition-colors">
                hola@yalu.pe
              </a>
            </p>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-gray-800 mt-8 pt-5 flex flex-col md:flex-row items-center justify-between gap-2 text-[10px] text-gray-600">
          <span>&copy; {year} Librería Bazar Yalú. Todos los derechos reservados.</span>
          <span>Hecho con ❤️ en Perú</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
