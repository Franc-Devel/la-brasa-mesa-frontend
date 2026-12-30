import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { ESTADOS_MENU } from "../constants";
import type { ItemSeleccionPedido, MenuItem } from "../types";
import { useAuth } from "./AuthContext";

interface EstadoPedidoLocal {
  id: string;
  seleccion: ItemSeleccionPedido[];
  mesa: number | null;
}

export interface ValorPedidoContext {
  seleccion: ItemSeleccionPedido[];
  mesa: number | null;
  setMesa: (valor: string | number | null) => void;
  totalUnidades: number;
  costoTotal: number;
  agregarMenu: (menu: MenuItem) => { ok: boolean; mensaje?: string };
  restarMenu: (idMenu: string) => void;
  quitarMenu: (idMenu: string) => void;
  limpiarSeleccion: () => void;
}

const PedidoContext = createContext<ValorPedidoContext | undefined>(undefined);
const MAX_UNIDADES = 50;

const leerGuardado = <T,>(clave: string, valorPorDefecto: T): T => {
  try {
    const crudo = localStorage.getItem(clave);
    if (!crudo) return valorPorDefecto;
    return (JSON.parse(crudo) as T) ?? valorPorDefecto;
  } catch {
    return valorPorDefecto;
  }
};

const cargarPedido = (id: string): EstadoPedidoLocal => ({
  id,
  seleccion: leerGuardado<ItemSeleccionPedido[]>(`labrasa_seleccion_${id}`, []),
  mesa: leerGuardado<number | null>(`labrasa_mesa_${id}`, null),
});

export const PedidoProvider = ({ children }: { children: ReactNode }) => {
  const { usuarioLogueado, esAdmin } = useAuth();
  const usuarioId = usuarioLogueado?._id || "invitado";
  const [pedido, setPedido] = useState<EstadoPedidoLocal>(() =>
    cargarPedido(usuarioId)
  );
  if (pedido.id !== usuarioId) setPedido(cargarPedido(usuarioId));
  const { seleccion, mesa } = pedido;

  useEffect(() => {
    localStorage.setItem(
      `labrasa_seleccion_${pedido.id}`,
      JSON.stringify(pedido.seleccion)
    );
    localStorage.setItem(
      `labrasa_mesa_${pedido.id}`,
      JSON.stringify(pedido.mesa)
    );
  }, [pedido]);

  const actualizarSeleccion = (
    cambio: (items: ItemSeleccionPedido[]) => ItemSeleccionPedido[]
  ) =>
    setPedido((previo) => ({
      ...previo,
      seleccion: cambio(previo.seleccion),
    }));

  const setMesa = (valor: string | number | null) => {
    const numero = Number(valor);
    setPedido((previo) => ({
      ...previo,
      mesa:
        Number.isInteger(numero) && numero >= 1 && numero <= 50 ? numero : null,
    }));
  };

  const agregarMenu = (menu: MenuItem): { ok: boolean; mensaje?: string } => {
    if (esAdmin) {
      return {
        ok: false,
        mensaje: "El administrador no puede armar pedidos",
      };
    }
    if (menu?.estado !== ESTADOS_MENU.DISPONIBLE) {
      return { ok: false, mensaje: "Este plato no está disponible" };
    }
    actualizarSeleccion((items) =>
      items.some((item) => item._id === menu._id)
        ? items.map((item) =>
            item._id === menu._id
              ? { ...item, cantidad: Math.min(item.cantidad + 1, MAX_UNIDADES) }
              : item
          )
        : [
            ...items,
            {
              _id: menu._id,
              nombre: menu.nombre,
              precio: menu.precio,
              imagen: menu.imagen,
              categoria: menu.categoria,
              cantidad: 1,
            },
          ]
    );
    return { ok: true };
  };

  const restarMenu = (idMenu: string) =>
    actualizarSeleccion((items) =>
      items
        .map((item) =>
          item._id === idMenu ? { ...item, cantidad: item.cantidad - 1 } : item
        )
        .filter((item) => item.cantidad > 0)
    );

  const quitarMenu = (idMenu: string) =>
    actualizarSeleccion((items) => items.filter((item) => item._id !== idMenu));

  const limpiarSeleccion = () => actualizarSeleccion(() => []);

  const { totalUnidades, costoTotal } = useMemo(
    () =>
      seleccion.reduce(
        (totales, item) => ({
          totalUnidades: totales.totalUnidades + item.cantidad,
          costoTotal: totales.costoTotal + item.precio * item.cantidad,
        }),
        { totalUnidades: 0, costoTotal: 0 }
      ),
    [seleccion]
  );

  return (
    <PedidoContext.Provider
      value={{
        seleccion,
        mesa,
        setMesa,
        totalUnidades,
        costoTotal,
        agregarMenu,
        restarMenu,
        quitarMenu,
        limpiarSeleccion,
      }}
    >
      {children}
    </PedidoContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const usePedido = (): ValorPedidoContext => {
  const contexto = useContext(PedidoContext);
  if (!contexto) {
    throw new Error("usePedido debe usarse dentro de PedidoProvider");
  }
  return contexto;
};
