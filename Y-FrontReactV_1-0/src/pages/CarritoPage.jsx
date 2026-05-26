import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import PaymentForm from "../components/Checkout/PaymentForm";

const TrashIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14H6L5 6" />
    <path d="M10 11v6M14 11v6" />
    <path d="M9 6V4h6v2" />
  </svg>
);

const CarritoPage = () => {
  const [items, setItems] = useState(
    () => JSON.parse(localStorage.getItem("yalu_carrito") || "[]")
  );

  const leer = useCallback(
    () => setItems(JSON.parse(localStorage.getItem("yalu_carrito") || "[]")),
    []
  );

  useEffect(() => {
    window.addEventListener("yalu:carrito-sync", leer);
    return () => window.removeEventListener("yalu:carrito-sync", leer);
  }, [leer]);

  const guardar = (nuevos) => {
    localStorage.setItem("yalu_carrito", JSON.stringify(nuevos));
    setItems(nuevos);
    window.dispatchEvent(new CustomEvent("yalu:carrito-sync"));
  };

  // Incrementar con validacion de stock real guardado en el item
  const incrementar = (id) => {
    const item = items.find(i => i.id === id);
    if (!item) return;
    const limite = typeof item.stockMax === "number" ? item.stockMax : 99;
    if (item.cantidad >= limite) {
      alert(`Solo hay ${limite} unidades disponibles de "${item.nombre}".`);
      return;
    }
    guardar(items.map(i => i.id === id ? { ...i, cantidad: i.cantidad + 1 } : i));
  };

  const decrementar = (id) => {
    const item = items.find(i => i.id === id);
    if (!item) return;
    if (item.cantidad <= 1) guardar(items.filter(i => i.id !== id));
    else guardar(items.map(i => i.id === id ? { ...i, cantidad: i.cantidad - 1 } : i));
  };

  const eliminar = (id) => guardar(items.filter(i => i.id !== id));

  const total      = items.reduce((s, i) => s + i.precio * i.cantidad, 0);
  const totalItems = items.reduce((s, i) => s + i.cantidad, 0);

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Tu carrito esta vacio</h2>
        <Link to="/productos" className="bg-red-600 text-white px-8 py-3 rounded-full">
          Ver productos
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Mi Carrito ({totalItems} productos)</h1>
      <div className="flex flex-col lg:flex-row gap-8">

        <div className="flex-1 flex flex-col gap-4">
          {items.map((item) => {
            const limite   = typeof item.stockMax === "number" ? item.stockMax : 99;
            const enLimite = item.cantidad >= limite;
            return (
              <div key={item.id} className="flex gap-4 p-4 bg-white border border-gray-100 rounded-2xl shadow-sm">
                <img
                  src={item.imagen || "/placeholder.png"}
                  alt={item.nombre}
                  className="w-20 h-20 object-cover rounded-xl"
                />
                <div className="flex-1">
                  <h3 className="font-semibold">{item.nombre}</h3>
                  <p className="text-red-600 font-bold">S/. {item.precio.toFixed(2)}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      onClick={() => decrementar(item.id)}
                      className="w-7 h-7 border rounded bg-gray-50"
                    >
                      -
                    </button>
                    <span className="w-8 text-center">{item.cantidad}</span>
                    <button
                      onClick={() => incrementar(item.id)}
                      disabled={enLimite}
                      className={`w-7 h-7 border rounded ${
                        enLimite
                          ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                          : "bg-gray-50"
                      }`}
                    >
                      +
                    </button>
                  </div>
                  {enLimite && (
                    <p className="text-xs text-orange-500 mt-1">
                      Maximo disponible: {limite} und.
                    </p>
                  )}
                </div>
                <button
                  onClick={() => eliminar(item.id)}
                  className="text-gray-300 hover:text-red-500"
                >
                  <TrashIcon />
                </button>
              </div>
            );
          })}
        </div>

        <div className="lg:w-80">
          <div className="bg-white p-6 rounded-2xl border shadow-sm sticky top-24">
            <h2 className="font-bold mb-4">Resumen del pedido</h2>
            <div className="flex justify-between mb-4 font-bold text-xl border-t pt-4">
              <span>Total</span>
              <span className="text-red-600">S/. {total.toFixed(2)}</span>
            </div>
            <PaymentForm total={total} />
            <Link
              to="/productos"
              className="block text-center text-sm text.gray-400 mt-4 underline"
            >
              Seguir comprando
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CarritoPage;