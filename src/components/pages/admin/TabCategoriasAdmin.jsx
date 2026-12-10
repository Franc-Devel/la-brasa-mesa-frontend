import { Tags } from "lucide-react";

const TabCategoriasAdmin = ({ categorias = [] }) => (
  <section aria-labelledby="titulo-categorias" className="space-y-5">
    <h2 id="titulo-categorias" className="flex items-center gap-2 font-display text-2xl text-cream">
      <Tags className="h-6 w-6 text-gold" aria-hidden="true" /> Categorías
    </h2>
    {categorias.length === 0 ? (
      <p className="bistro-card p-6 text-center text-muted">Todavía no hay categorías cargadas.</p>
    ) : (
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {categorias.map((categoria) => {
          const activa = categoria.estado === "activa";
          return (
            <li key={categoria._id} className={`bistro-card flex items-center justify-between gap-3 p-4 ${activa ? "" : "opacity-60"}`}>
              <span className="break-words font-medium text-cream">{categoria.nombre}</span>
              <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${activa ? "bg-emerald-500/15 text-emerald-300" : "bg-white/10 text-muted"}`}>
                {activa ? "Activa" : "Inactiva"}
              </span>
            </li>
          );
        })}
      </ul>
    )}
  </section>
);

export default TabCategoriasAdmin;
