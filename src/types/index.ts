import type {
  EstadoCategoria,
  EstadoMenu,
  EstadoPago,
  EstadoPedido,
  EstadoUsuario,
  EtiquetaMenu,
  RolUsuario,
} from "../constants";

export interface Usuario {
  _id: string;
  nombre: string;
  apellido: string;
  email: string;
  rol: RolUsuario;
  estado: EstadoUsuario;
  isVerified?: boolean;
  cantidadPedidos?: number;
}

export interface Categoria {
  _id: string;
  nombre: string;
  estado: EstadoCategoria;
  createdAt?: string;
  updatedAt?: string;
}

export interface MenuItem {
  _id: string;
  nombre: string;
  estado: EstadoMenu;
  precio: number;
  detalle: string;
  categoria: string;
  imagen: string;
  ingredientes: string[];
  etiquetas: EtiquetaMenu[];
  vecesPedido?: number;
}

export interface ItemSeleccionPedido {
  _id: string;
  nombre: string;
  precio: number;
  imagen: string;
  categoria: string;
  cantidad: number;
}

export interface ItemPedidoGuardado {
  menu: string;
  nombre: string;
  precioUnitario: number;
  cantidad: number;
  imagen: string;
}

export interface PedidoUsuarioResumen {
  _id: string;
  nombre: string;
  apellido?: string;
  email: string;
}

export interface Pedido {
  _id: string;
  usuario?: PedidoUsuarioResumen | string | null;
  fecha: string;
  mesa: number | null;
  menus: ItemPedidoGuardado[];
  costoTotal: number;
  estado: EstadoPedido;
  estadoPago: EstadoPago;
  orderIdMP?: string;
  notas?: string;
}

export interface EstadisticasPedidosAdmin {
  total: number;
  pendientes: number;
  realizados: number;
  recaudacion: number;
  menuMasPedido: { nombre: string; vecesPedido: number } | null;
  clienteConMasPedidos: {
    nombre: string;
    apellido?: string;
    email: string;
    cantidadPedidos: number;
  } | null;
}

export interface DatosFormularioMenu {
  nombre: string;
  precio: number | string;
  categoria: string;
  detalle: string;
  estado?: EstadoMenu;
  ingredientes?: string;
  etiquetas?: EtiquetaMenu[];
  imagenArchivo?: FileList | null;
  imagenUrl?: string;
}
