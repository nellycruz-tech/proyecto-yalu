import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './config/firebase';
import MainLayout from './layouts/MainLayout';
import Productos from './pages/Productos';
import ProductoDetalle from './pages/ProductoDetalle';
import CarritoPage from './pages/CarritoPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AuthModal from './components/Auth/AuthModal';
import SettingsPage from './pages/Settings/SettingsPage';
import Encargos from './pages/Encargos';
import EncargoDetalle from './pages/EncargoDetalle';


// Calcula el total de items desde localStorage
const calcularCartCount = () => {
  try {
    const items = JSON.parse(localStorage.getItem('yalu_carrito') || '[]');
    return items.reduce((acc, i) => acc + (i.cantidad || 1), 0);
  } catch {
    return 0;
  }
};

const App = () => {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authModal, setAuthModal] = useState({ isOpen: false, mode: 'login' });
  const [cartCount, setCartCount] = useState(calcularCartCount); // ← NUEVO

  // Sincroniza cartCount cuando el carrito cambia desde cualquier componente
  useEffect(() => {
    const sync = () => setCartCount(calcularCartCount());
    window.addEventListener('yalu:carrito-sync', sync);
    return () => window.removeEventListener('yalu:carrito-sync', sync);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthLoading(false);
      if (firebaseUser) setAuthModal({ isOpen: false, mode: 'login' });
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (e.data.data) {
        console.log("Token generado:", e.data.data.token);
      }
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    localStorage.removeItem('firebase_token');
    setUser(null);
  };

  const openAuthModal = (mode = 'login') => setAuthModal({ isOpen: true, mode });
  const closeAuthModal = () => setAuthModal({ isOpen: false, mode: 'login' });

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <svg className="animate-spin text-red-600" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" strokeOpacity="0.2" />
            <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
          </svg>
          <span className="text-sm text-gray-400 font-medium">Cargando Yalú...</span>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/registro" element={<RegisterPage />} />

        <Route element={
          < MainLayout
            user={user}
            onLogout={handleLogout}
            openAuthModal={openAuthModal}
            cartCount={cartCount}
          />
        }>
          <Route index element={<Navigate to="/productos" replace />} />
          <Route path="/productos" element={<Productos />} />
          <Route path="/productos/:id" element={<ProductoDetalle />} />
          <Route path="/carrito" element={<CarritoPage />} />
          <Route path="/configuracion" element={<SettingsPage />} />
          <Route path="/encargos" element={<Encargos />} />
          <Route path="/encargos/:id" element={<EncargoDetalle />} /> 


          <Route path="*" element={
            <div className="flex flex-col items-center justify-center flex-1 py-32 text-center px-6">
              <div className="text-6xl mb-4">📦</div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Página no encontrada</h2>
              <p className="text-gray-500 mb-6">La página que buscas no existe.</p>
              <a href="/productos" className="bg-red-600 text-white px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-red-700 transition-colors">
                Ir al catálogo
              </a>
            </div>
          } />
        </Route>
      </Routes>

      <AuthModal
        isOpen={authModal.isOpen}
        onClose={closeAuthModal}
        initialMode={authModal.mode}
        lang={localStorage.getItem('yalu_lang') || 'es'}
      />
    </BrowserRouter>
  );
};

export default App;