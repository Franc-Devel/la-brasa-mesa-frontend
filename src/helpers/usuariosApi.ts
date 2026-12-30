import type { EstadoUsuario, RolUsuario } from "../constants";
import { apiJson } from "./apiClient";

export interface DatosRegistro {
  nombre: string;
  apellido: string;
  email: string;
  password: string;
}

export interface DatosLogin {
  email: string;
  password: string;
}

export interface DatosPerfil {
  nombre: string;
  apellido: string;
  password?: string;
}

export interface DatosContacto {
  nombre: string;
  apellido: string;
  email: string;
  mensaje: string;
}

export interface DatosAltaUsuarioAdmin extends DatosRegistro {
  rol?: RolUsuario;
  estado?: EstadoUsuario;
}

export const registrarUsuarioAPI = (datos: DatosRegistro): Promise<Response> =>
  apiJson("/usuarios/registro", { method: "POST", body: datos });

export const verificarCuentaAPI = (
  email: string,
  codigo: string
): Promise<Response> =>
  apiJson("/usuarios/verificar", { method: "POST", body: { email, codigo } });

export const reenviarCodigoAPI = (email: string): Promise<Response> =>
  apiJson("/usuarios/nuevo-codigo", { method: "POST", body: { email } });

export const loginUsuarioAPI = (credenciales: DatosLogin): Promise<Response> =>
  apiJson("/usuarios/login", {
    method: "POST",
    body: credenciales,
    auth: true,
  });

export const logoutUsuarioAPI = (): Promise<Response> =>
  apiJson("/usuarios/logout", { method: "POST", auth: true });

export const obtenerSesionAPI = (): Promise<Response> =>
  apiJson("/usuarios/sesion", { auth: true });

export const obtenerPerfilAPI = (): Promise<Response> =>
  apiJson("/usuarios/perfil", { auth: true });

export const actualizarPerfilAPI = (datos: DatosPerfil): Promise<Response> =>
  apiJson("/usuarios/perfil", { method: "PUT", body: datos, auth: true });

export const enviarContactoAPI = (datos: DatosContacto): Promise<Response> =>
  apiJson("/usuarios/contacto", { method: "POST", body: datos });

export const listarUsuariosAdminAPI = (): Promise<Response> =>
  apiJson("/usuarios", { auth: true });

export const crearUsuarioAdminAPI = (
  datos: DatosAltaUsuarioAdmin
): Promise<Response> =>
  apiJson("/usuarios", { method: "POST", body: datos, auth: true });

export const cambiarEstadoUsuarioAPI = (
  id: string,
  estado: EstadoUsuario
): Promise<Response> =>
  apiJson(`/usuarios/${id}`, {
    method: "PATCH",
    body: { estado },
    auth: true,
  });

export const borrarUsuarioAPI = (id: string): Promise<Response> =>
  apiJson(`/usuarios/${id}`, { method: "DELETE", auth: true });
