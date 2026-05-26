import { useState } from 'react';
import { useCulqi } from '../../hooks/useCulqi';
import { procesarPagoCulqi } from '../../services/api';

const PaymentForm = ({ total, items = [] }) => {
  const [procesando, setProcesando] = useState(false);
  const [error, setError]           = useState(null);
  const [exito, setExito]           = useState(false);

  // Callback que Culqi ejecuta tras tokenizar la tarjeta
  const handleToken = async (token) => {
    // Cerrar el modal de Culqi inmediatamente
    window.Culqi?.close();
    setProcesando(true);
    setError(null);

    try {
      await procesarPagoCulqi(token, total, items);
      setExito(true);
      // Limpiar carrito tras pago exitoso
      localStorage.removeItem('yalu_carrito');
      window.dispatchEvent(new CustomEvent('yalu:carrito-sync'));
    } catch (err) {
      const msg = err.response?.data?.error || 'Error al procesar el pago. Intenta nuevamente.';
      setError(msg);
    } finally {
      setProcesando(false);
    }
  };

  const { openCheckout } = useCulqi(handleToken);

  if (exito) {
    return (
      <div className="text-center py-4">
        <p className="text-green-600 font-bold text-lg">✅ ¡Pago exitoso!</p>
        <p className="text-sm text-gray-500 mt-1">Tu pedido ha sido registrado.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {error && (
        <p className="text-red-600 text-sm text-center bg-red-50 rounded-lg px-3 py-2">
          {error}
        </p>
      )}
      <button
        onClick={() => openCheckout(total)}
        disabled={procesando}
        className={`w-full py-3.5 rounded-xl font-bold text-sm transition-colors ${
          procesando
            ? 'bg-gray-400 text-white cursor-not-allowed'
            : 'bg-red-600 text-white hover:bg-red-700'
        }`}
      >
        {procesando
          ? 'Procesando pago...'
          : `Proceder al pago (S/ ${total.toFixed(2)})`}
      </button>
    </div>
  );
};

export default PaymentForm;