import { ChefHat, Eye, Flame, Leaf, Plus, Sprout, WheatOff, type LucideIcon } from "lucide-react";
import { ESTADOS_MENU } from "../../../constants";
import { useAuth } from "../../../context/AuthContext";
import { usePedido } from "../../../context/PedidoContext";
import { FALLBACK_PLATO, formatoMoneda } from "../../../helpers/formato";
import type { MenuItem } from "../../../types";

const ICONO_ETIQUETA: Record<string, LucideIcon> = {
  Vegetariano: Leaf,
  Vegano: Sprout,
  "Sin TACC": WheatOff,
  Picante: Flame,
  "Recomendado del Chef": ChefHat,
};

interface CardMenuProps {
  menu: MenuItem;
  onAgregar: (menu: MenuItem) => void;
  onDetalle: (menu: MenuItem) => void;
}

const CardMenu = ({ menu, onAgregar, onDetalle }: CardMenuProps) => {
  const { esAdmin } = useAuth();
  const { seleccion } = usePedido();
  const disponible = menu.estado === ESTADOS_MENU.DISPONIBLE;
  const cantidad = seleccion.find((item) => item._id === menu._id)?.cantidad ?? 0;

  return (
    <article className="bistro-card flex flex-col overflow-hidden p-0">
      <div className="relative">
        <img
          src={menu.imagen || FALLBACK_PLATO}
          alt={menu.nombre}
          loading="lazy"
          onError={(evento) => {
            evento.currentTarget.onerror = null;
            evento.currentTarget.src = FALLBACK_PLATO;
          }}
          className={`h-48 w-full object-cover ${disponible ? "" : "grayscale"}`}
        />
        {!disponible && (
          <div className="absolute inset-0 flex items-center justify-center bg-espresso/70">
            <span className="rounded-full border border-cream/30 px-4 py-1 text-sm font-semibold uppercase tracking-wider text-cream">
              No disponible
            </span>
          </div>
        )}
        {cantidad > 0 && (
          <span className="absolute right-3 top-3 rounded-full bg-ember px-3 py-1 text-xs font-bold text-white">
            ×{cantidad} en tu pedido
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <p className="text-xs uppercase tracking-wider text-gold">{menu.categoria}</p>
          <h3 className="font-display text-xl text-cream">{menu.nombre}</h3>
          <p className="mt-1 line-clamp-2 text-sm text-muted">{menu.detalle}</p>
        </div>

        {menu.etiquetas?.length > 0 && (
          <ul className="flex flex-wrap gap-1.5" aria-label="Etiquetas del plato">
            {menu.etiquetas.map((etiqueta) => {
              const Icono = ICONO_ETIQUETA[etiqueta] ?? Leaf;
              return (
                <li key={etiqueta} className="flex items-center gap-1 rounded-full bg-white/5 px-2 py-0.5 text-xs text-cream/85">
                  <Icono className="h-3.5 w-3.5 text-gold" aria-hidden="true" /> {etiqueta}
                </li>
              );
            })}
          </ul>
        )}

        <p className="mt-auto pt-2 text-lg font-bold text-gold">{formatoMoneda(menu.precio)}</p>
        <div className={`grid gap-2 ${esAdmin ? "" : "grid-cols-2"}`}>
          <button
            type="button"
            onClick={() => onDetalle(menu)}
            className="btn-outline-warm px-3 py-2 text-sm"
            aria-label={`Ver detalle de ${menu.nombre}`}
          >
            <Eye className="h-4 w-4" aria-hidden="true" /> Detalle
          </button>
          {!esAdmin && (
            <button
              type="button"
              onClick={() => onAgregar(menu)}
              disabled={!disponible}
              className="btn-ember px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
              aria-label={`Pedir ${menu.nombre}`}
            >
              <Plus className="h-4 w-4" aria-hidden="true" /> Pedir
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

export default CardMenu;
