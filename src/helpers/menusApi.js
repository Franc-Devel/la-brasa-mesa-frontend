import { apiFormData, apiJson } from "./apiClient";

const construirQueryMenus = (filtros) => {
  if (!filtros || typeof filtros !== "object") return "";
  const params = new URLSearchParams();
  for (const [clave, valor] of Object.entries(filtros)) {
    if (valor !== undefined && valor !== null && valor !== "") {
      params.append(clave, String(valor));
    }
  }
  const query = params.toString();
  return query ? `?${query}` : "";
};

const enviarMenu = (path, method, datos) =>
  datos instanceof FormData
    ? apiFormData(path, { method, formData: datos, auth: true })
    : apiJson(path, { method, body: datos, auth: true });

export const listarCategoriasAPI = () => apiJson("/categorias");

export const obtenerCategoriaPorIdAPI = (id) => apiJson(`/categorias/${id}`);

export const crearCategoriaAPI = (datos) =>
  apiJson("/categorias", { method: "POST", body: datos, auth: true });

export const editarCategoriaAPI = (id, datos) =>
  apiJson(`/categorias/${id}`, { method: "PUT", body: datos, auth: true });

export const borrarCategoriaAPI = (id) =>
  apiJson(`/categorias/${id}`, { method: "DELETE", auth: true });

export const listarMenusAPI = (filtros = {}) =>
  apiJson(`/menus${construirQueryMenus(filtros)}`);

export const obtenerMenuPorIdAPI = (id) => apiJson(`/menus/${id}`);

export const crearMenuAPI = (datos) => enviarMenu("/menus", "POST", datos);

export const editarMenuAPI = (id, datos) =>
  enviarMenu(`/menus/${id}`, "PUT", datos);

export const borrarMenuAPI = (id) =>
  apiJson(`/menus/${id}`, { method: "DELETE", auth: true });
