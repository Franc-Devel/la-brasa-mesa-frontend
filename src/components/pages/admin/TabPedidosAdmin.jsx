import { useState } from "react";
import Swal from "sweetalert2";
import { Check, ClipboardList, X } from "lucide-react";
import { cambiarEstadoPedidoAPI } from "../../../helpers/queries";
import { formatoFecha, formatoMoneda, SWAL_BISTRO } from "../../../helpers/formato";

const ESTADOS = {
  pendiente: { texto: "Pendiente", clase: "bg-gold/15 text-gold" },
  realizado: { texto: "Realizado", clase: "bg-emerald-500/15 text-emerald-300" },
  cancelado: { texto: "Cancelado", clase: "bg-red-500/15 text-red-300" },
};
const FILTROS = [["todos", "Todos"], ["pendiente", "Pendientes"], ["realizado", "Realizados"], ["cancelado", "Cancelados"]];

const TabPedidosAdmin = ({ pedidos = [], setPedidos }) => {
  const [filtro, setFiltro] = useState("todos");
  const [procesando, setProcesando] = useState(null);
  const visibles = filtro === "todos" ? pedidos : pedidos.filter((p) => p.estado === filtro);

  const cambiarEstado = async (pedido, estado) => {
    if (estado === "cancelado") {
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
      const datos = await respuesta.json();
      if (!respuesta.ok) throw new Error(datos.mensaje);
      setPedidos((previos) => previos.map((p) => (p._id === pedido._id ? datos.pedido : p)));
    } catch (error) {
      Swal.fire({ ...SWAL_BISTRO, icon: "error", title: "No se pudo actualizar", text: error.message || "Intentá nuevamente." });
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
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${filtro === valor ? "bg-ember text-white" : "bg-white/10 text-muted hover:bg-white/20"}`}
          >
            {texto} ({valor === "todos" ? pedidos.length : pedidos.filter((p) => p.estado === valor).length})
          </button>
        ))}
      </div>
      {visibles.length === 0 ? (
        <p className="bistro-card p-6 text-center text-muted">{pedidos.length === 0 ? "Todavía no hay pedidos." : "No hay pedidos con ese estado."}</p>
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {visibles.map((pedido) => {
            const estado = ESTADOS[pedido.estado];
            return (
              <li key={pedido._id} className="bistro-card flex flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-cream">Pedido #{pedido._id.slice(-6).toUpperCase()}</h3>
                    <p className="text-xs text-muted">{formatoFecha(pedido.fecha)} · {pedido.mesa ? `Mesa ${pedido.mesa}` : "Sin mesa"}</p>
                    <p className="mt-1 break-words text-sm text-cream/85">{pedido.usuario?.nombre ?? "Cliente eliminado"} {pedido.usuario && <span className="text-muted">({pedido.usuario.email})</span>}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${estado.clase}`}>{estado.texto}</span>
                </div>
                <ul className="mt-3 space-y-1 text-sm text-cream/85">
                  {pedido.menus.map((item) => <li key={item.menu}>{item.cantidad} × {item.nombre}</li>)}
                </ul>
                {pedido.notas && <p className="mt-2 break-words rounded-lg bg-gold/10 px-3 py-2 text-sm text-gold">Notas: {pedido.notas}</p>}
                <p className="mt-3 border-t border-white/10 pt-3 text-right font-bold text-gold">Total {formatoMoneda(pedido.costoTotal)}</p>
                {pedido.estado === "pendiente" && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={() => cambiarEstado(pedido, "realizado")} disabled={procesando === pedido._id} className="btn-ember flex-1 px-4 py-2 text-sm disabled:opacity-50">
                      <Check className="h-4 w-4" aria-hidden="true" /> Marcar Realizado
                    </button>
                    <button type="button" onClick={() => cambiarEstado(pedido, "cancelado")} disabled={procesando === pedido._id} className="flex items-center justify-center gap-2 rounded-lg border border-red-400/40 px-4 py-2 text-sm text-red-300 hover:bg-red-500/10 disabled:opacity-50">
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
