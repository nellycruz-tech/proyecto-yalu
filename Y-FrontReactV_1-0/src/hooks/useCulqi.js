import { useEffect, useCallback } from 'react';

/**
 * Hook que gestiona el ciclo de vida del script de Culqi v4.
 * Expone openCheckout(amount, onToken) donde onToken recibe
 * el objeto token generado por Culqi al completar el formulario.
 */
export const useCulqi = (onToken) => {
  useEffect(() => {
    // Evitar doble carga del script
    if (document.getElementById('culqi-script')) {
      if (window.Culqi) {
        window.Culqi.publicKey = import.meta.env.VITE_CULQI_PUBLIC_KEY;
      }
      return;
    }

    const script = document.createElement('script');
    script.id = 'culqi-script';
    script.src = 'https://checkout.culqi.com/js/v4';
    script.async = true;
    script.onload = () => {
      window.Culqi.publicKey = import.meta.env.VITE_CULQI_PUBLIC_KEY;
    };
    document.body.appendChild(script);
  }, []);

  // Culqi llama a window.culqi() cuando el usuario completa el pago.
  // DEBE estar en window — es obligatorio por la librería.
  useEffect(() => {
    window.culqi = () => {
      if (window.Culqi.token) {
        onToken(window.Culqi.token);
      } else if (window.Culqi.order) {
        console.info('[Culqi] Order recibida:', window.Culqi.order);
      }
    };
    // Limpieza al desmontar para no dejar callbacks huérfanos
    return () => { window.culqi = null; };
  }, [onToken]);

  const openCheckout = useCallback((amount) => {
    if (!window.Culqi) {
      console.warn('[Culqi] Script no cargado aún');
      return;
    }
    window.Culqi.settings({
      title: 'Bazar Yalú',
      currency: 'PEN',
      amount: Math.round(amount * 100), // Culqi trabaja en céntimos
    });
    window.Culqi.open();
  }, []);

  return { openCheckout };
};