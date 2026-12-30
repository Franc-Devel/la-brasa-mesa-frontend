import type { ChangeEvent } from "react";
import { RotateCcw, Search } from "lucide-react";
import { ETIQUETAS_MENU } from "../../../helpers/validaciones";
import type { Categoria } from "../../../types";

export interface EstadoFiltrosCarta {
  termino: string;
  categoria: string;
  etiqueta: string;
  orden: string;
  soloDisponibles: boolean;
}

// eslint-disable-next-line react-refresh/only-export-components
export const FILTROS_INICIALES: EstadoFiltrosCarta = {
  termino: "",
  categoria: "Todas",
  etiqueta: "Todas",
  orden: "destacados",
  soloDisponibles: false,
};

const ORDENES = [
  { valor: "destacados", texto: "Destacados" },
  { valor: "populares", texto: "Más pedidos" },
  { valor: "precio-asc", texto: "Menor precio" },
  { valor: "precio-desc", texto: "Mayor precio" },
  { valor: "nombre", texto: "Nombre (A-Z)" },
];

interface FiltrosCartaProps {
  filtros: EstadoFiltrosCarta;
  onCambiar: (nuevos: EstadoFiltrosCarta) => void;
  categorias?: Categoria[];
}

const FiltrosCarta = ({ filtros, onCambiar, categorias = [] }: FiltrosCartaProps) => {
  const cambiar =
    (campo: keyof EstadoFiltrosCarta) =>
    (evento: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const target = evento.target;
      const valor =
        target instanceof HTMLInputElement && target.type === "checkbox"
          ? target.checked
          : target.value;
      onCambiar({ ...filtros, [campo]: valor });
    };

  const hayFiltros = JSON.stringify(filtros) !== JSON.stringify(FILTROS_INICIALES);

  return (
    <form
      role="search"
      onSubmit={(evento) => evento.preventDefault()}
      className="bistro-card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      <div className="relative sm:col-span-2 lg:col-span-4">
        <label htmlFor="filtro-termino" className="sr-only">
          Buscar platos
        </label>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input
          id="filtro-termino"
          type="search"
          value={filtros.termino}
          onChange={cambiar("termino")}
          placeholder="Buscar por nombre, descripción o categoría"
          maxLength={60}
          className="bistro-input w-full pl-9"
        />
      </div>
      <div>
        <label htmlFor="filtro-categoria" className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted">
          Categoría
        </label>
        <select id="filtro-categoria" value={filtros.categoria} onChange={cambiar("categoria")} className="bistro-input w-full">
          <option value="Todas">Todas</option>
          {categorias.map((categoriaItem) => (
            <option key={categoriaItem._id} value={categoriaItem.nombre}>
              {categoriaItem.nombre}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="filtro-etiqueta" className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted">
          Preferencia
        </label>
        <select id="filtro-etiqueta" value={filtros.etiqueta} onChange={cambiar("etiqueta")} className="bistro-input w-full">
          <option value="Todas">Todas</option>
          {ETIQUETAS_MENU.map((etiquetaItem) => (
            <option key={etiquetaItem} value={etiquetaItem}>
              {etiquetaItem}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="filtro-orden" className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted">
          Ordenar por
        </label>
        <select id="filtro-orden" value={filtros.orden} onChange={cambiar("orden")} className="bistro-input w-full">
          {ORDENES.map(({ valor, texto }) => (
            <option key={valor} value={valor}>
              {texto}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col justify-end gap-2">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-cream">
          <input
            type="checkbox"
            checked={filtros.soloDisponibles}
            onChange={cambiar("soloDisponibles")}
            className="h-4 w-4 accent-ember"
          />
          Solo disponibles
        </label>
        <button
          type="button"
          onClick={() => onCambiar(FILTROS_INICIALES)}
          disabled={!hayFiltros}
          className="btn-outline-warm py-2 text-sm disabled:opacity-40"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" /> Restablecer
        </button>
      </div>
    </form>
  );
};

export default FiltrosCarta;
