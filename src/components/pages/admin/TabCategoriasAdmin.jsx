import { useForm } from "react-hook-form";
import Swal from "sweetalert2";
import { Plus, Power, Tags } from "lucide-react";
import { cambiarEstadoCategoriaAPI, crearCategoriaAPI } from "../../../helpers/queries";
import { SWAL_BISTRO } from "../../../helpers/formato";

const TabCategoriasAdmin = ({ categorias = [], setCategorias }) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  const crearCategoria = async ({ nombre }) => {
    try {
      const respuesta = await crearCategoriaAPI(nombre.trim());
      const datos = await respuesta.json();
      if (!respuesta.ok) throw new Error(datos.mensaje);
      setCategorias((previas) => [...previas, datos.categoria].sort((a, b) => a.nombre.localeCompare(b.nombre)));
      reset();
      Swal.fire({ ...SWAL_BISTRO, icon: "success", title: datos.mensaje, timer: 1600, showConfirmButton: false });
    } catch (error) {
      Swal.fire({ ...SWAL_BISTRO, icon: "error", title: "No se pudo crear", text: error.message || "Intentá nuevamente." });
    }
  };

  const alternarEstado = async (categoria) => {
    const estado = categoria.estado === "activa" ? "inactiva" : "activa";
    const { isConfirmed } = await Swal.fire({
      ...SWAL_BISTRO,
      icon: "question",
      title: `¿Marcar "${categoria.nombre}" como ${estado}?`,
      text: estado === "inactiva" ? "Dejará de aparecer en los filtros de la carta." : "Volverá a aparecer en los filtros de la carta.",
      showCancelButton: true,
      confirmButtonText: "Sí, cambiar",
      cancelButtonText: "Cancelar",
    });
    if (!isConfirmed) return;
    try {
      const respuesta = await cambiarEstadoCategoriaAPI(categoria._id, estado);
      const datos = await respuesta.json();
      if (!respuesta.ok) throw new Error(datos.mensaje);
      setCategorias((previas) => previas.map((c) => (c._id === categoria._id ? datos.categoria : c)));
    } catch (error) {
      Swal.fire({ ...SWAL_BISTRO, icon: "error", title: "No se pudo actualizar", text: error.message || "Intentá nuevamente." });
    }
  };

  return (
    <section aria-labelledby="titulo-categorias" className="space-y-5">
      <h2 id="titulo-categorias" className="flex items-center gap-2 font-display text-2xl text-cream">
        <Tags className="h-6 w-6 text-gold" aria-hidden="true" /> Categorías
      </h2>
      <form onSubmit={handleSubmit(crearCategoria)} noValidate className="bistro-card flex flex-col gap-3 p-4 sm:flex-row sm:items-start">
        <div className="flex-1">
          <label htmlFor="nombre-categoria" className="sr-only">Nombre de la nueva categoría</label>
          <input
            id="nombre-categoria"
            placeholder="Nueva categoría (ej: Pizzas)"
            maxLength={60}
            aria-invalid={!!errors.nombre}
            className="bistro-input w-full"
            {...register("nombre", {
              required: "Ingresá un nombre",
              validate: (valor) => valor.trim().length >= 2 || "Debe tener entre 2 y 60 caracteres",
            })}
          />
          {errors.nombre && <p role="alert" className="mt-1 text-sm text-red-400">{errors.nombre.message}</p>}
        </div>
        <button type="submit" disabled={isSubmitting} className="btn-ember disabled:opacity-60">
          <Plus className="h-4 w-4" aria-hidden="true" /> {isSubmitting ? "Guardando..." : "Agregar"}
        </button>
      </form>
      {categorias.length === 0 ? (
        <p className="bistro-card p-6 text-center text-muted">Todavía no hay categorías cargadas.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categorias.map((categoria) => {
            const activa = categoria.estado === "activa";
            return (
              <li key={categoria._id} className="bistro-card flex items-center justify-between gap-3 p-4">
                <span className={`break-words font-medium ${activa ? "text-cream" : "text-muted line-through"}`}>{categoria.nombre}</span>
                <button
                  type="button"
                  onClick={() => alternarEstado(categoria)}
                  aria-label={`${activa ? "Activa: inactivar" : "Inactiva: activar"} ${categoria.nombre}`}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${activa ? "bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25" : "bg-white/10 text-muted hover:bg-white/20"}`}
                >
                  <Power className="h-3.5 w-3.5" aria-hidden="true" /> {activa ? "Activa" : "Inactiva"}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};

export default TabCategoriasAdmin;
