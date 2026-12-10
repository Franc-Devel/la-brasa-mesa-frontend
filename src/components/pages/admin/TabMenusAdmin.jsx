import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, UtensilsCrossed } from "lucide-react";
import { FALLBACK_PLATO, formatoMoneda } from "../../../helpers/formato";

const normalizar = (texto = "") => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const TabMenusAdmin = ({ menus = [] }) => {
  const [busqueda, setBusqueda] = useState("");
  const filtrados = useMemo(() => {
    const termino = normalizar(busqueda.trim());
    return menus.filter((m) => normalizar(`${m.nombre} ${m.categoria}`).includes(termino));
  }, [menus, busqueda]);

  return (
    <section aria-labelledby="titulo-menus" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="titulo-menus" className="flex items-center gap-2 font-display text-2xl text-cream">
          <UtensilsCrossed className="h-6 w-6 text-gold" aria-hidden="true" /> Menús
        </h2>
        <Link to="/administrador/menus/crear" className="btn-ember px-4 py-2 text-sm">
          <Plus className="h-4 w-4" aria-hidden="true" /> Nuevo plato
        </Link>
      </div>
      <div className="relative">
        <label htmlFor="buscar-menu-admin" className="sr-only">Buscar plato por nombre o categoría</label>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input id="buscar-menu-admin" type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar por nombre o categoría" className="bistro-input w-full pl-9" />
      </div>
      {filtrados.length === 0 ? (
        <p className="bistro-card p-6 text-center text-muted">{menus.length === 0 ? "Todavía no hay platos en la carta." : "Ningún plato coincide con la búsqueda."}</p>
      ) : (
        <ul className="space-y-3">
          {filtrados.map((menu) => (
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
};

export default TabMenusAdmin;
