import { useMemo } from "react";
import { CheckCircle2, Clock, Crown, Flame, Wallet, type LucideIcon } from "lucide-react";
import { ESTADOS_PEDIDO, ROLES } from "../../../constants";
import { formatoMoneda, nombreCompletoUsuario } from "../../../helpers/formato";
import type { MenuItem, Pedido, Usuario } from "../../../types";

const mayorPor = <T,>(
  lista: readonly T[],
  obtenerValor: (item: T) => number
): T | null =>
  lista.reduce<T | null>(
    (mejor, actual) =>
      obtenerValor(actual) > (mejor ? obtenerValor(mejor) : 0) ? actual : mejor,
    null
  );

interface TarjetaProps {
  icono: LucideIcon;
  titulo: string;
  valor: string | number;
  detalle?: string | null;
  className?: string;
}

const Tarjeta = ({
  icono: Icono,
  titulo,
  valor,
  detalle,
  className = "",
}: TarjetaProps) => (
  <article className={`bistro-card flex flex-col gap-2 p-4 ${className}`}>
    <div className="flex items-center gap-2 text-sm text-muted">
      <Icono size={18} className="text-gold" aria-hidden="true" />
      <h2>{titulo}</h2>
    </div>
    <p className="font-display text-2xl text-cream break-words [overflow-wrap:anywhere]">
      {valor}
    </p>
    {detalle && <p className="text-xs text-muted">{detalle}</p>}
  </article>
);

interface EstadisticasAdminProps {
  pedidos?: Pedido[];
  menus?: MenuItem[];
  usuarios?: Usuario[];
}

const EstadisticasAdmin = ({
  pedidos = [],
  menus = [],
  usuarios = [],
}: EstadisticasAdminProps) => {
  const { pendientes, realizados, valorActivos } = useMemo(
    () =>
      pedidos.reduce(
        (total, { estado, costoTotal }) =>
          estado === ESTADOS_PEDIDO.CANCELADO
            ? total
            : {
                pendientes:
                  total.pendientes + (estado === ESTADOS_PEDIDO.PENDIENTE ? 1 : 0),
                realizados:
                  total.realizados + (estado === ESTADOS_PEDIDO.REALIZADO ? 1 : 0),
                valorActivos: total.valorActivos + (costoTotal || 0),
              },
        { pendientes: 0, realizados: 0, valorActivos: 0 }
      ),
    [pedidos]
  );

  const platoTop = useMemo(
    () => mayorPor(menus, (menuItem) => menuItem.vecesPedido ?? 0),
    [menus]
  );
  const clienteTop = useMemo(
    () =>
      mayorPor(
        usuarios.filter((usuarioItem) => usuarioItem.rol === ROLES.CLIENTE),
        (usuarioItem) => usuarioItem.cantidadPedidos ?? 0
      ),
    [usuarios]
  );

  return (
    <section
      aria-label="Estadísticas del restaurante"
      className="grid grid-cols-2 gap-4 lg:grid-cols-4"
    >
      <Tarjeta icono={Clock} titulo="Pendientes" valor={pendientes} />
      <Tarjeta icono={CheckCircle2} titulo="Realizados" valor={realizados} />
      <Tarjeta
        icono={Wallet}
        titulo="Valor de pedidos activos"
        valor={formatoMoneda(valorActivos)}
        className="col-span-2"
      />
      <Tarjeta
        icono={Flame}
        titulo="Plato más pedido"
        valor={platoTop?.nombre ?? "Sin datos aún"}
        detalle={platoTop ? `${platoTop.vecesPedido ?? 0} pedidos` : null}
        className="lg:col-span-2"
      />
      <Tarjeta
        icono={Crown}
        titulo="Cliente con más pedidos"
        valor={clienteTop ? nombreCompletoUsuario(clienteTop) : "Sin datos aún"}
        detalle={clienteTop ? `${clienteTop.cantidadPedidos ?? 0} pedidos` : null}
        className="lg:col-span-2"
      />
    </section>
  );
};

export default EstadisticasAdmin;
