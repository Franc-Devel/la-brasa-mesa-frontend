import type { EstadoPedido } from "../constants";
import { apiJson } from "./apiClient";

export interface DatosCrearPedido {
  menus: Array<{ menuId: string; cantidad: number }>;
  mesa: number | null;
  notas: string;
}

export const crearPedidoAPI = (datos: DatosCrearPedido): Promise<Response> =>
  apiJson("/pedidos", { method: "POST", body: datos, auth: true });

export const misPedidosAPI = (): Promise<Response> =>
  apiJson("/pedidos/mis-pedidos", { auth: true });

export const obtenerPedidoAPI = (
  id: string,
  signal?: AbortSignal
): Promise<Response> => apiJson(`/pedidos/${id}`, { auth: true, signal });

export const listarPedidosAdminAPI = (): Promise<Response> =>
  apiJson("/pedidos", { auth: true });

export const cambiarEstadoPedidoAPI = (
  id: string,
  estado: EstadoPedido
): Promise<Response> =>
  apiJson(`/pedidos/${id}`, { method: "PATCH", body: { estado }, auth: true });

export const iniciarPagoAPI = (id: string): Promise<Response> =>
  apiJson(`/pedidos/${id}/pagar`, { method: "POST", auth: true });

export const confirmarPagoSalonAPI = (id: string): Promise<Response> =>
  apiJson(`/pedidos/${id}/pago-salon`, { method: "PATCH", auth: true });
