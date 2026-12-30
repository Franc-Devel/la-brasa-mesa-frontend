import { Link } from "react-router-dom";
import { CreditCard, Loader2 } from "lucide-react";
import { ESTADOS_PAGO, ESTADOS_PEDIDO, type EstadoPedido } from "../../../constants";
import { formatoFecha, formatoMoneda } from "../../../helpers/formato";
import type { Pedido } from "../../../types";

const ESTADOS_VISUALES: Record<EstadoPedido, { texto: string; clase: string }> = {
  [ESTADOS_PEDIDO.PENDIENTE]: { texto: "Pendiente", clase: "bg-gold/15 text-gold" },
  [ESTADOS_PEDIDO.REALIZADO]: { texto: "Realizado", clase: "bg-emerald-500/15 text-emerald-300" },
  [ESTADOS_PEDIDO.CANCELADO]: { texto: "Cancelado", clase: "bg-red-500/15 text-red-300" },
};

interface HistorialPedidosProps {
  pedidos?: Pedido[];
  cargando?: boolean;
  error?: string;
}

const HistorialPedidos = ({
  pedidos = [],
  cargando = false,
  error = "",
}: HistorialPedidosProps) => (
  <section aria-labelledby="titulo-historial" className="mt-12">
    <h2 id="titulo-historial" className="font-display text-2xl font-bold text-cream">
      Mis pedidos anteriores
    </h2>
    {cargando ? (
      <div role="status" className="flex justify-center py-10 text-gold">
        <Loader2 className="h-7 w-7 animate-spin" aria-label="Cargando pedidos" />
      </div>
    ) : error ? (
      <p role="alert" className="bistro-card mt-4 p-6 text-center text-red-300">
        {error}
      </p>
    ) : pedidos.length === 0 ? (
      <p className="bistro-card mt-4 p-6 text-center text-muted">
        Todavía no hiciste ningún pedido.
      </p>
    ) : (
      <ul className="mt-4 space-y-4">
        {pedidos.map((pedido) => {
          const estado =
            ESTADOS_VISUALES[pedido.estado] ?? ESTADOS_VISUALES[ESTADOS_PEDIDO.PENDIENTE];
          return (
            <li key={pedido._id} className="bistro-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-cream">
                    Pedido #{pedido._id.slice(-6).toUpperCase()}
                  </h3>
                  <p className="text-xs text-muted">
                    {formatoFecha(pedido.fecha)}
                    {pedido.mesa ? ` · Mesa ${pedido.mesa}` : ""}
                  </p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${estado.clase}`}>
                  {estado.texto}
                </span>
              </div>
              <ul className="mt-3 space-y-1 text-sm text-cream/85">
                {pedido.menus.map((item) => (
                  <li key={item.menu} className="flex justify-between gap-3">
                    <span>
                      {item.cantidad} × {item.nombre}
                    </span>
                    <span className="text-muted">
                      {formatoMoneda(item.precioUnitario * item.cantidad)}
                    </span>
                  </li>
                ))}
              </ul>
              {pedido.notas && (
                <p className="mt-2 break-words [overflow-wrap:anywhere] text-xs text-muted">
                  Notas: {pedido.notas}
                </p>
              )}
              <p className="mt-3 border-t border-white/10 pt-3 text-right font-bold text-gold">
                Total {formatoMoneda(pedido.costoTotal)}
              </p>
              {pedido.estadoPago === ESTADOS_PAGO.APROBADO ? (
                <p className="mt-2 text-right text-sm font-semibold text-emerald-300">
                  Pago aprobado
                </p>
              ) : (
                pedido.estado === ESTADOS_PEDIDO.PENDIENTE && (
                  <Link
                    to={`/pago/${pedido._id}`}
                    className="btn-ember mt-3 w-full text-sm sm:ml-auto sm:w-fit"
                  >
                    <CreditCard className="h-4 w-4" aria-hidden="true" /> Ir a pagar
                  </Link>
                )
              )}
            </li>
          );
        })}
      </ul>
    )}
  </section>
);

export default HistorialPedidos;
