import { useEffect } from "react";
import { Plus, X } from "lucide-react";
import { ESTADOS_MENU } from "../../../constants";
import { useAuth } from "../../../context/AuthContext";
import { FALLBACK_PLATO, formatoMoneda } from "../../../helpers/formato";
import type { MenuItem } from "../../../types";

interface ModalDetalleMenuProps {
  menu: MenuItem | null;
  onCerrar: () => void;
  onAgregar: (menu: MenuItem) => void;
}

const ModalDetalleMenu = ({ menu, onCerrar, onAgregar }: ModalDetalleMenuProps) => {
  const { esAdmin } = useAuth();

  useEffect(() => {
    if (!menu) return;
    const cerrarConEscape = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") onCerrar();
    };
    const overflowPrevio = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", cerrarConEscape);
    return () => {
      document.body.style.overflow = overflowPrevio;
      window.removeEventListener("keydown", cerrarConEscape);
    };
  }, [menu, onCerrar]);

  if (!menu) return null;
  const disponible = menu.estado === ESTADOS_MENU.DISPONIBLE;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-4" onClick={onCerrar}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-detalle-menu"
        className="bistro-card relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-b-none p-0 sm:rounded-b-2xl"
        onClick={(evento) => evento.stopPropagation()}
      >
        <button
          type="button"
          onClick={onCerrar}
          autoFocus
          aria-label="Cerrar detalle"
          className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-espresso/80 text-cream hover:text-ember"
        >
          <X className="h-5 w-5" />
        </button>
        <img
          src={menu.imagen || FALLBACK_PLATO}
          alt={menu.nombre}
          onError={(evento) => {
            evento.currentTarget.onerror = null;
            evento.currentTarget.src = FALLBACK_PLATO;
          }}
          className="h-56 w-full object-cover sm:h-64"
        />
        <div className="space-y-4 p-5">
          <div>
            <p className="text-xs uppercase tracking-wider text-gold">{menu.categoria}</p>
            <h2 id="titulo-detalle-menu" className="font-display text-2xl text-cream">
              {menu.nombre}
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-muted">{menu.detalle}</p>
          {menu.etiquetas?.length > 0 && (
            <ul className="flex flex-wrap gap-1.5" aria-label="Etiquetas del plato">
              {menu.etiquetas.map((etiqueta) => (
                <li key={etiqueta} className="rounded-full bg-white/5 px-2.5 py-0.5 text-xs text-cream/85">
                  {etiqueta}
                </li>
              ))}
            </ul>
          )}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-cream">Ingredientes</h3>
            {menu.ingredientes?.length > 0 ? (
              <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-muted">
                {menu.ingredientes.map((ingrediente) => (
                  <li key={ingrediente} className="before:mr-2 before:text-ember before:content-['•']">
                    {ingrediente}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted">Consultá los ingredientes con nuestro personal.</p>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            <p className="text-2xl font-bold text-gold">{formatoMoneda(menu.precio)}</p>
            {!esAdmin && (
              <button
                type="button"
                onClick={() => onAgregar(menu)}
                disabled={!disponible}
                className="btn-ember disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus className="h-4 w-4" aria-hidden="true" /> {disponible ? "Agregar al pedido" : "No disponible"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModalDetalleMenu;
