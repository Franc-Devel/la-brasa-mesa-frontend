export const ROLES = {
  ADMIN: "admin",
  CLIENTE: "cliente",
} as const;

export type RolUsuario = (typeof ROLES)[keyof typeof ROLES];

export const ESTADOS_USUARIO = {
  ACTIVO: "activo",
  INACTIVO: "inactivo",
} as const;

export type EstadoUsuario = (typeof ESTADOS_USUARIO)[keyof typeof ESTADOS_USUARIO];

export const ESTADOS_CATEGORIA = {
  ACTIVA: "activa",
  INACTIVA: "inactiva",
} as const;

export type EstadoCategoria = (typeof ESTADOS_CATEGORIA)[keyof typeof ESTADOS_CATEGORIA];

export const ESTADOS_MENU = {
  DISPONIBLE: "disponible",
  NO_DISPONIBLE: "no_disponible",
} as const;

export type EstadoMenu = (typeof ESTADOS_MENU)[keyof typeof ESTADOS_MENU];

export const ESTADOS_PEDIDO = {
  PENDIENTE: "pendiente",
  REALIZADO: "realizado",
  CANCELADO: "cancelado",
} as const;

export type EstadoPedido = (typeof ESTADOS_PEDIDO)[keyof typeof ESTADOS_PEDIDO];

export const ESTADOS_PAGO = {
  NO_PAGADO: "no_pagado",
  PENDIENTE: "pendiente",
  APROBADO: "aprobado",
  RECHAZADO: "rechazado",
} as const;

export type EstadoPago = (typeof ESTADOS_PAGO)[keyof typeof ESTADOS_PAGO];

export const ETIQUETAS_MENU = [
  "Vegetariano",
  "Vegano",
  "Sin TACC",
  "Picante",
  "Recomendado del Chef",
] as const;

export type EtiquetaMenu = (typeof ETIQUETAS_MENU)[number];

export const REGEX_NOMBRE_PERSONA =
  /^\s*[A-Za-zÁÉÍÓÚáéíóúÑñÜüÇç]+(?:[\s'’-][A-Za-zÁÉÍÓÚáéíóúÑñÜüÇç]+)*\s*$/;

export const REGEX_EMAIL = /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/;

export const REGEX_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,18}$/;

export const REGEX_URL_IMAGEN =
  /^https?:\/\/(?:[-A-Za-z0-9]+\.)+[A-Za-z0-9]{2,}(?:\/[^\s]*)?\.(?:jpg|jpeg|png|webp|avif|svg)(?:\?.*)?$/i;

export const TIPOS_IMAGEN_PERMITIDOS = ["image/jpeg", "image/png", "image/webp"] as const;
export const MAX_BYTES_IMAGEN = 2 * 1024 * 1024;
