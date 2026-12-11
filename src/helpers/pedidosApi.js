import { apiJson } from "./apiClient";

export const crearPedidoAPI = (datos) =>
  apiJson("/pedidos", { method: "POST", body: datos, auth: true });

export const misPedidosAPI = () => apiJson("/pedidos/mis-pedidos", { auth: true });

export const obtenerPedidoAPI = (id, signal) => apiJson(`/pedidos/${id}`, { auth: true, signal });

export const listarPedidosAdminAPI = () => apiJson("/pedidos", { auth: true });

export const cambiarEstadoPedidoAPI = (id, estado) =>
  apiJson(`/pedidos/${id}/estado`, { method: "PATCH", body: { estado }, auth: true });

export const iniciarPagoAPI = (id) =>
  apiJson(`/pedidos/${id}/pagar`, { method: "POST", auth: true });

export const confirmarPagoSalonAPI = (id) =>
  apiJson(`/pedidos/${id}/pago-salon`, { method: "PATCH", auth: true });
