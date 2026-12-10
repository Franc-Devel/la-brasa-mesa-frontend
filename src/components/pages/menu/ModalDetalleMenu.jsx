import { X } from "lucide-react";
import { FALLBACK_PLATO, formatoMoneda } from "../../../helpers/formato";

const ModalDetalleMenu = ({ menu, onCerrar }) => {
  if (!menu) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-4" onClick={onCerrar}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-detalle-menu"
        className="bistro-card relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-b-none sm:rounded-b-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onCerrar}
          aria-label="Cerrar detalle"
          className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-espresso/80 text-cream hover:text-ember"
        >
          <X className="h-5 w-5" />
        </button>
        <img
          src={menu.imagen || FALLBACK_PLATO}
          alt={menu.nombre}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = FALLBACK_PLATO;
          }}
          className="h-56 w-full object-cover sm:h-64"
        />
        <div className="space-y-4 p-5">
          <div>
            <p className="text-xs uppercase tracking-wider text-gold">{menu.categoria}</p>
            <h2 id="titulo-detalle-menu" className="font-display text-2xl text-cream">{menu.nombre}</h2>
          </div>
          <p className="text-sm leading-relaxed text-muted">{menu.detalle}</p>
          {menu.etiquetas?.length > 0 && (
            <ul className="flex flex-wrap gap-1.5" aria-label="Etiquetas del plato">
              {menu.etiquetas.map((etiqueta) => (
                <li key={etiqueta} className="rounded-full bg-white/5 px-2.5 py-0.5 text-xs text-cream/85">{etiqueta}</li>
              ))}
            </ul>
          )}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-cream">Ingredientes</h3>
            {menu.ingredientes?.length > 0 ? (
              <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-muted">
                {menu.ingredientes.map((ingrediente) => (
                  <li key={ingrediente} className="before:mr-2 before:text-ember before:content-['•']">{ingrediente}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted">Consultá los ingredientes con nuestro personal.</p>
            )}
          </div>
          <p className="text-2xl font-bold text-gold">{formatoMoneda(menu.precio)}</p>
        </div>
      </div>
    </div>
  );
};

export default ModalDetalleMenu;
