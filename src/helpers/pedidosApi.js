import { apiJson } from "./apiClient";

export const crearPedidoAPI = (datos) =>
  apiJson("/pedidos", { method: "POST", body: datos, auth: true });

export const misPedidosAPI = () => apiJson("/pedidos/mis-pedidos", { auth: true });

export const obtenerPedidoAPI = (id) => apiJson(`/pedidos/${id}`, { auth: true });

export const listarPedidosAdminAPI = () => apiJson("/pedidos", { auth: true });

export const cambiarEstadoPedidoAPI = (id, estado) =>
  apiJson(`/pedidos/${id}/estado`, { method: "PATCH", body: { estado }, auth: true });
