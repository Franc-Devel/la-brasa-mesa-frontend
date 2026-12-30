import { useState, type Dispatch, type SetStateAction } from "react";
import Swal from "sweetalert2";
import { Check, ClipboardList, X } from "lucide-react";
import { ESTADOS_PEDIDO, type EstadoPedido } from "../../../constants";
import { cambiarEstadoPedidoAPI } from "../../../helpers/queries";
import {
  formatoFecha,
  formatoMoneda,
  nombreCompletoUsuario,
  SWAL_BISTRO,
} from "../../../helpers/formato";
import type { Pedido, PedidoUsuarioResumen } from "../../../types";

const ESTADOS_VISUALES: Record<EstadoPedido, { texto: string; clase: string }> = {
  [ESTADOS_PEDIDO.PENDIENTE]: { texto: "Pendiente", clase: "bg-gold/15 text-gold" },
  [ESTADOS_PEDIDO.REALIZADO]: { texto: "Realizado", clase: "bg-emerald-500/15 text-emerald-300" },
  [ESTADOS_PEDIDO.CANCELADO]: { texto: "Cancelado", clase: "bg-red-500/15 text-red-300" },
};

type FiltroPedido = "todos" | EstadoPedido;

const FILTROS: ReadonlyArray<[FiltroPedido, string]> = [
  ["todos", "Todos"],
  [ESTADOS_PEDIDO.PENDIENTE, "Pendientes"],
  [ESTADOS_PEDIDO.REALIZADO, "Realizados"],
  [ESTADOS_PEDIDO.CANCELADO, "Cancelados"],
];

interface TabPedidosAdminProps {
  pedidos?: Pedido[];
  setPedidos: Dispatch<SetStateAction<Pedido[]>>;
}

const TabPedidosAdmin = ({ pedidos = [], setPedidos }: TabPedidosAdminProps) => {
  const [filtro, setFiltro] = useState<FiltroPedido>("todos");
  const [procesando, setProcesando] = useState<string | null>(null);
  const visibles =
    filtro === "todos"
      ? pedidos
      : pedidos.filter((pedidoItem) => pedidoItem.estado === filtro);

  const cambiarEstado = async (pedido: Pedido, estado: EstadoPedido) => {
    if (estado === ESTADOS_PEDIDO.CANCELADO) {
      const { isConfirmed } = await Swal.fire({
        ...SWAL_BISTRO,
        icon: "warning",
        title: `¿Cancelar el pedido #${pedido._id.slice(-6).toUpperCase()}?`,
        showCancelButton: true,
        confirmButtonText: "Sí, cancelar pedido",
        cancelButtonText: "Volver",
      });
      if (!isConfirmed) return;
    }
    setProcesando(pedido._id);
    try {
      const respuesta = await cambiarEstadoPedidoAPI(pedido._id, estado);
      const datos = (await respuesta.json()) as { mensaje?: string; pedido: Pedido };
      if (!respuesta.ok) throw new Error(datos.mensaje);
      setPedidos((previos) =>
        previos.map((pedidoItem) =>
          pedidoItem._id === pedido._id ? datos.pedido : pedidoItem
        )
      );
    } catch (error) {
      const mensaje = error instanceof Error ? error.message : "Intentá nuevamente.";
      Swal.fire({
        ...SWAL_BISTRO,
        icon: "error",
        title: "No se pudo actualizar",
        text: mensaje,
      });
    } finally {
      setProcesando(null);
    }
  };

  return (
    <section aria-labelledby="titulo-pedidos" className="space-y-5">
      <h2 id="titulo-pedidos" className="flex items-center gap-2 font-display text-2xl text-cream">
        <ClipboardList className="h-6 w-6 text-gold" aria-hidden="true" /> Pedidos
      </h2>
      <div role="group" aria-label="Filtrar pedidos por estado" className="flex flex-wrap gap-2">
        {FILTROS.map(([valor, texto]) => (
          <button
            key={valor}
            type="button"
            onClick={() => setFiltro(valor)}
            aria-pressed={filtro === valor}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              filtro === valor
                ? "bg-ember text-white"
                : "bg-white/10 text-muted hover:bg-white/20"
            }`}
          >
            {texto} (
            {valor === "todos"
              ? pedidos.length
              : pedidos.filter((pedidoItem) => pedidoItem.estado === valor).length}
            )
          </button>
        ))}
      </div>
      {visibles.length === 0 ? (
        <p className="bistro-card p-6 text-center text-muted">
          {pedidos.length === 0
            ? "Todavía no hay pedidos."
            : "No hay pedidos con ese estado."}
        </p>
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {visibles.map((pedido) => {
            const estado =
              ESTADOS_VISUALES[pedido.estado] ??
              ESTADOS_VISUALES[ESTADOS_PEDIDO.PENDIENTE];
            const usuarioObj =
              pedido.usuario && typeof pedido.usuario === "object"
                ? (pedido.usuario as PedidoUsuarioResumen)
                : null;
            return (
              <li key={pedido._id} className="bistro-card flex flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-cream">
                      Pedido #{pedido._id.slice(-6).toUpperCase()}
                    </h3>
                    <p className="text-xs text-muted">
                      {formatoFecha(pedido.fecha)} ·{" "}
                      {pedido.mesa ? `Mesa ${pedido.mesa}` : "Sin mesa"}
                    </p>
                    <p className="mt-1 break-words [overflow-wrap:anywhere] text-sm text-cream/85">
                      {usuarioObj ? nombreCompletoUsuario(usuarioObj) : "Cliente eliminado"}{" "}
                      {usuarioObj && (
                        <span className="break-all text-muted">({usuarioObj.email})</span>
                      )}
                    </p>
                  </div>
                  <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${estado.clase}`}>
                    {estado.texto}
                  </span>
                </div>
                <ul className="mt-3 space-y-1 text-sm text-cream/85">
                  {pedido.menus.map((item) => (
                    <li key={item.menu}>
                      {item.cantidad} × {item.nombre}
                    </li>
                  ))}
                </ul>
                {pedido.notas && (
                  <p className="mt-2 break-words [overflow-wrap:anywhere] rounded-lg bg-gold/10 px-3 py-2 text-sm text-gold">
                    Notas: {pedido.notas}
                  </p>
                )}
                <p className="mt-3 border-t border-white/10 pt-3 text-right font-bold text-gold">
                  Total {formatoMoneda(pedido.costoTotal)}
                </p>
                {pedido.estado === ESTADOS_PEDIDO.PENDIENTE && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => cambiarEstado(pedido, ESTADOS_PEDIDO.REALIZADO)}
                      disabled={procesando === pedido._id}
                      className="btn-ember flex-1 px-4 py-2 text-sm disabled:opacity-50"
                    >
                      <Check className="h-4 w-4" aria-hidden="true" /> Marcar Realizado
                    </button>
                    <button
                      type="button"
                      onClick={() => cambiarEstado(pedido, ESTADOS_PEDIDO.CANCELADO)}
                      disabled={procesando === pedido._id}
                      className="flex items-center justify-center gap-2 rounded-lg border border-red-400/40 px-4 py-2 text-sm text-red-300 hover:bg-red-500/10 disabled:opacity-50"
                    >
                      <X className="h-4 w-4" aria-hidden="true" /> Cancelar
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};

export default TabPedidosAdmin;
