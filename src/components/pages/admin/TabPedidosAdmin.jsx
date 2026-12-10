import { useState } from "react";
import { ClipboardList } from "lucide-react";
import { formatoFecha, formatoMoneda } from "../../../helpers/formato";

const ESTADOS = {
  pendiente: { texto: "Pendiente", clase: "bg-gold/15 text-gold" },
  realizado: { texto: "Realizado", clase: "bg-emerald-500/15 text-emerald-300" },
  cancelado: { texto: "Cancelado", clase: "bg-red-500/15 text-red-300" },
};
const FILTROS = [["todos", "Todos"], ["pendiente", "Pendientes"], ["realizado", "Realizados"], ["cancelado", "Cancelados"]];

const TabPedidosAdmin = ({ pedidos = [] }) => {
  const [filtro, setFiltro] = useState("todos");
  const visibles = filtro === "todos" ? pedidos : pedidos.filter((p) => p.estado === filtro);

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
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};

export default TabPedidosAdmin;
