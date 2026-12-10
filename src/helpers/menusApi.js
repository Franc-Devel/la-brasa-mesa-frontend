import { apiJson } from "./apiClient";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001/api";

const construirQueryMenus = (filtros = {}) => {
  const params = new URLSearchParams();
  Object.entries(filtros).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.append(key, value);
    }
  });
  const query = params.toString();
  return query ? `?${query}` : "";
};

const enviarMenuFormData = async (path, method, formData) => {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    credentials: "include",
    body: formData,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.mensaje || data.message || "Error en la solicitud");
  return data;
};

export const listarCategoriasAPI = () => apiJson("/categorias?todas=true");

export const crearCategoriaAPI = (datos) =>
  apiJson("/categorias", { method: "POST", body: datos, auth: true });

export const cambiarEstadoCategoriaAPI = (id, datos = {}) =>
  apiJson(`/categorias/${id}/estado`, { method: "PATCH", body: datos, auth: true });

export const listarMenusAPI = (filtros = {}) =>
  apiJson(`/menus${construirQueryMenus(filtros)}`);

export const obtenerMenuPorIdAPI = (id) => apiJson(`/menus/${id}`);

export const crearMenuAPI = (datos) =>
  datos instanceof FormData
    ? enviarMenuFormData("/menus", "POST", datos)
    : apiJson("/menus", { method: "POST", body: datos, auth: true });

export const editarMenuAPI = (id, datos) =>
  datos instanceof FormData
    ? enviarMenuFormData(`/menus/${id}`, "PUT", datos)
    : apiJson(`/menus/${id}`, { method: "PUT", body: datos, auth: true });

export const cambiarEstadoMenuAPI = (id, datos = {}) =>
  apiJson(`/menus/${id}/estado`, { method: "PATCH", body: datos, auth: true });

export const borrarMenuAPI = (id) =>
  apiJson(`/menus/${id}`, { method: "DELETE", auth: true });

export const restaurarCartaAPI = (datos = {}) =>
  apiJson("/menus/restaurar-carta", { method: "POST", body: datos, auth: true });
