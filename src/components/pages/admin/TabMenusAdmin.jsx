import { Link } from "react-router-dom";
import { Plus, UtensilsCrossed } from "lucide-react";
import { FALLBACK_PLATO, formatoMoneda } from "../../../helpers/formato";

const TabMenusAdmin = ({ menus = [] }) => (
  <section aria-labelledby="titulo-menus" className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 id="titulo-menus" className="flex items-center gap-2 font-display text-2xl text-cream">
        <UtensilsCrossed className="h-6 w-6 text-gold" aria-hidden="true" /> Menús
      </h2>
      <Link to="/administrador/menus/crear" className="btn-ember px-4 py-2 text-sm">
        <Plus className="h-4 w-4" aria-hidden="true" /> Nuevo plato
      </Link>
    </div>
    {menus.length === 0 ? (
      <p className="bistro-card p-6 text-center text-muted">Todavía no hay platos en la carta.</p>
    ) : (
      <ul className="space-y-3">
        {menus.map((menu) => (
          <li key={menu._id} className="bistro-card flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
            <img
              src={menu.imagen || FALLBACK_PLATO}
              alt=""
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = FALLBACK_PLATO;
              }}
              className="h-32 w-full rounded-lg object-cover sm:h-16 sm:w-16"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-cream">{menu.nombre}</p>
              <p className="text-xs text-muted">
                {menu.categoria} · Pedido {menu.vecesPedido ?? 0} {menu.vecesPedido === 1 ? "vez" : "veces"}
              </p>
            </div>
            <p className="font-bold text-gold">{formatoMoneda(menu.precio)}</p>
          </li>
        ))}
      </ul>
    )}
  </section>
);

export default TabMenusAdmin;
