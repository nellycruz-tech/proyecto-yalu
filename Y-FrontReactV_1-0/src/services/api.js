import axios from "axios";
import { auth } from "../config/firebase";

const BASE_URL = import.meta.env.VITE_API_URL || "";
const GATEWAY_URL = import.meta.env.VITE_GATEWAY_URL || "http://localhost:8080";

// Instancia principal hacia Django
const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Instancia hacia API Gateway (microservicios Spring Boot)
const msApi = axios.create({
  baseURL: GATEWAY_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 5000,
});

// Interceptor auth - solo para Django
api.interceptors.request.use(async (config) => {
  try {
    const user = auth.currentUser;
    if (user) {
      const token = await user.getIdToken(true);
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (error) {
    console.error("Error al obtener token:", error);
  }
  if (config.data instanceof FormData) {
    delete config.headers["Content-Type"];
  }
  return config;
}, (error) => Promise.reject(error));

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 || err.response?.status === 403) {
      // solo limpias si habia algo guardado antes
    }
    return Promise.reject(err);
  }
);

// Endpoints Django - sin cambios
export const getProductos = (params = {}) => api.get("/api/catalogo/productos/", { params });
export const getProducto = (pk) => api.get(`/api/catalogo/productos/${pk}/`);
export const buscarProductos = (query, limit = 6) =>
  api.get("/api/catalogo/productos/", { params: { search: query, page_size: limit } });
export const getCategorias = () => api.get("/api/catalogo/categorias/");
export const getMarcas = () => api.get("/api/catalogo/marcas/");
export const loginFirebase = (token) => api.post("/api/usuarios/login/", { firebase_token: token });
export const getPerfil = (uid) => api.get("/api/usuarios/perfil/", { params: { uid } });
export const crearPedido = (data) => api.post("/api/ventas/pedidos/crear/", data);
export const crearPedidoInvitado = (data) => api.post("/api/ventas/pedidos/crear-invitado/", data);
export const getPedidos = () => api.get("/api/ventas/pedidos/");
export const getTrabajos = () => api.get("/api/trabajos/");
export const getTrabajo = (pk) => api.get(`/api/trabajos/${pk}/`);
export const sincronizarCarrito = (pedidoId) => api.post("/api/ventas/sincronizar-carrito/", { pedido_id: pedidoId });
export const getTrabajosRelacionados = (pk) => api.get(`/api/trabajos/${pk}/relacionados/`);
export const enviarValoracion = (pk, data) => api.post(`/api/trabajos/${pk}/valorar/`, data);

export const procesarPagoCulqi = async (token, total, items = []) => {
  const response = await api.post("/api/ventas/pagos/procesar/", {
    token_id: token.id,
    email:    token.email,
    monto:    Math.round(total * 100),
    items,
    descripcion: "Compra en Bazar Yalu",
  });
  return response.data;
};

// -------------------------------------------------------
// Endpoints ms-inventory via API Gateway (Spring Boot)
// -------------------------------------------------------

/**
 * Consulta el stock real de un producto desde ms-inventory.
 * Si el microservicio no responde, devuelve null (fallback a Django).
 */
export const getStockProducto = async (productoId) => {
  try {
    const res = await msApi.get(`/api/inventory/product/${productoId}`);
    return typeof res.data?.stock === "number" ? res.data.stock : null;
  } catch {
    return null;
  }
};

/**
 * Descuenta stock en ms-inventory cuando se agrega al carrito.
 * Fire-and-forget: no bloquea la UX si falla.
 */
export const notificarStockCarrito = async (productoId, productoNombre, cantidad) => {
  try {
    await msApi.put("/api/inventory/stock", {
      productId:   productoId,
      productName: productoNombre,
      quantity:    cantidad,
      operation:   "SUBTRACT",
    });
  } catch {
    // Silencioso: Django valida en checkout de todas formas
  }
};

export { msApi };
export default api;