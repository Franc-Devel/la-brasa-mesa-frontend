import {
  ESTADOS_MENU,
  type EstadoCategoria,
  type EstadoMenu,
} from "../constants";
import type { DatosFormularioMenu } from "../types";
import { API_URL, apiJson } from "./apiClient";

export interface ParametrosListarMenus {
  pagina?: number;
  limite?: number;
  termino?: string;
  categoria?: string;
  etiqueta?: string;
  soloDisponibles?: boolean;
  orden?: string;
}

export const listarMenusAPI = ({
  pagina = 1,
  limite = 9,
  termino = "",
  categoria = "",
  etiqueta = "",
  soloDisponibles = false,
  orden = "destacados",
}: ParametrosListarMenus = {}): Promise<Response> => {
  const params = new URLSearchParams({
    pagina: String(pagina),
    limite: String(limite),
    orden,
  });
  if (termino.trim()) params.append("termino", termino.trim());
  if (categoria && categoria !== "Todas") params.append("categoria", categoria);
  if (etiqueta && etiqueta !== "Todas") params.append("etiqueta", etiqueta);
  if (soloDisponibles) params.append("soloDisponibles", "true");
  return fetch(`${API_URL}/menus?${params.toString()}`);
};

export const obtenerMenuPorIdAPI = (id: string): Promise<Response> =>
  fetch(`${API_URL}/menus/${id}`);

const armarFormDataMenu = (datos: DatosFormularioMenu): FormData => {
  const formData = new FormData();
  formData.append("nombre", datos.nombre.trim());
  formData.append("precio", String(datos.precio));
  formData.append("categoria", datos.categoria);
  formData.append("detalle", datos.detalle.trim());
  formData.append("estado", datos.estado || ESTADOS_MENU.DISPONIBLE);
  if (datos.ingredientes?.trim()) {
    formData.append("ingredientes", datos.ingredientes.trim());
  }
  if (Array.isArray(datos.etiquetas)) {
    formData.append("etiquetas", JSON.stringify(datos.etiquetas));
  }
  if (datos.imagenArchivo?.[0]) {
    formData.append("imagen", datos.imagenArchivo[0]);
  } else if (datos.imagenUrl?.trim()) {
    formData.append("imagen", datos.imagenUrl.trim());
  }
  return formData;
};

export const crearMenuAPI = (datos: DatosFormularioMenu): Promise<Response> =>
  fetch(`${API_URL}/menus`, {
    method: "POST",
    credentials: "include",
    body: armarFormDataMenu(datos),
  });

export const editarMenuAPI = (
  id: string,
  datos: DatosFormularioMenu
): Promise<Response> =>
  fetch(`${API_URL}/menus/${id}`, {
    method: "PUT",
    credentials: "include",
    body: armarFormDataMenu(datos),
  });

export const cambiarEstadoMenuAPI = (
  id: string,
  estado: EstadoMenu
): Promise<Response> =>
  apiJson(`/menus/${id}`, {
    method: "PATCH",
    body: { estado },
    auth: true,
  });

export const borrarMenuAPI = (id: string): Promise<Response> =>
  apiJson(`/menus/${id}`, { method: "DELETE", auth: true });

export const restaurarCartaAPI = (): Promise<Response> =>
  apiJson("/menus/restaurar", { method: "POST", auth: true });

export const listarCategoriasAPI = (todas = false): Promise<Response> =>
  fetch(`${API_URL}/categorias${todas ? "?todas=true" : ""}`);

export const crearCategoriaAPI = (nombre: string): Promise<Response> =>
  apiJson("/categorias", { method: "POST", body: { nombre }, auth: true });

export const actualizarCategoriaAPI = (
  id: string,
  cambios: { nombre?: string; estado?: EstadoCategoria }
): Promise<Response> =>
  apiJson(`/categorias/${id}`, {
    method: "PATCH",
    body: cambios,
    auth: true,
  });

export const cambiarEstadoCategoriaAPI = (
  id: string,
  estado: EstadoCategoria
): Promise<Response> => actualizarCategoriaAPI(id, { estado });

export const borrarCategoriaAPI = (id: string): Promise<Response> =>
  apiJson(`/categorias/${id}`, { method: "DELETE", auth: true });
