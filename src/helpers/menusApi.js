import { API_URL, apiJson } from "./apiClient";

export const listarMenusAPI = ({
  pagina = 1,
  limite = 9,
  termino = "",
  categoria = "",
  etiqueta = "",
  soloDisponibles = false,
  orden = "destacados",
} = {}) => {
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

export const obtenerMenuPorIdAPI = (id) => fetch(`${API_URL}/menus/${id}`);

const armarFormDataMenu = (datos) => {
  const fd = new FormData();
  fd.append("nombre", datos.nombre.trim());
  fd.append("precio", String(datos.precio));
  fd.append("categoria", datos.categoria);
  fd.append("detalle", datos.detalle.trim());
  fd.append("estado", datos.estado || "disponible");
  if (datos.ingredientes?.trim()) {
    fd.append("ingredientes", datos.ingredientes.trim());
  }
  if (Array.isArray(datos.etiquetas)) {
    fd.append("etiquetas", JSON.stringify(datos.etiquetas));
  }
  if (datos.imagenArchivo?.[0]) {
    fd.append("imagen", datos.imagenArchivo[0]);
  } else if (datos.imagenUrl?.trim()) {
    fd.append("imagen", datos.imagenUrl.trim());
  }
  return fd;
};

export const crearMenuAPI = (datos) =>
  fetch(`${API_URL}/menus`, {
    method: "POST",
    credentials: "include",
    body: armarFormDataMenu(datos),
  });

export const editarMenuAPI = (id, datos) =>
  fetch(`${API_URL}/menus/${id}`, {
    method: "PUT",
    credentials: "include",
    body: armarFormDataMenu(datos),
  });

export const cambiarEstadoMenuAPI = (id, estado) =>
  apiJson(`/menus/${id}/estado`, {
    method: "PATCH",
    body: { estado },
    auth: true,
  });

export const borrarMenuAPI = (id) =>
  apiJson(`/menus/${id}`, { method: "DELETE", auth: true });

export const restaurarCartaAPI = () =>
  apiJson("/menus/restaurar", { method: "POST", auth: true });

export const listarCategoriasAPI = (todas = false) =>
  fetch(`${API_URL}/categorias${todas ? "?todas=true" : ""}`);

export const crearCategoriaAPI = (nombre) =>
  apiJson("/categorias", { method: "POST", body: { nombre }, auth: true });

export const cambiarEstadoCategoriaAPI = (id, estado) =>
  apiJson(`/categorias/${id}/estado`, {
    method: "PATCH",
    body: { estado },
    auth: true,
  });
