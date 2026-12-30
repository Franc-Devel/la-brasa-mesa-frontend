import { useState, type Dispatch, type SetStateAction } from "react";
import { useForm } from "react-hook-form";
import Swal from "sweetalert2";
import { Pencil, Plus, Power, Tags, Trash2 } from "lucide-react";
import { ESTADOS_CATEGORIA } from "../../../constants";
import {
  actualizarCategoriaAPI,
  borrarCategoriaAPI,
  crearCategoriaAPI,
} from "../../../helpers/queries";
import { SWAL_BISTRO } from "../../../helpers/formato";
import type { Categoria, MenuItem } from "../../../types";

interface FormularioCategoria {
  nombre: string;
}

interface TabCategoriasAdminProps {
  categorias?: Categoria[];
  setCategorias: Dispatch<SetStateAction<Categoria[]>>;
  setMenus?: Dispatch<SetStateAction<MenuItem[]>>;
}

const TabCategoriasAdmin = ({
  categorias = [],
  setCategorias,
  setMenus,
}: TabCategoriasAdminProps) => {
  const [procesando, setProcesando] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormularioCategoria>();

  const ordenarCategorias = (lista: Categoria[]): Categoria[] =>
    [...lista].sort((primera, segunda) =>
      primera.nombre.localeCompare(segunda.nombre)
    );

  const crearCategoria = async ({ nombre }: FormularioCategoria) => {
    try {
      const respuesta = await crearCategoriaAPI(nombre.trim());
      const datos = (await respuesta.json()) as {
        mensaje?: string;
        categoria: Categoria;
      };
      if (!respuesta.ok) throw new Error(datos.mensaje);
      setCategorias((previas) => ordenarCategorias([...previas, datos.categoria]));
      reset();
      Swal.fire({
        ...SWAL_BISTRO,
        icon: "success",
        title: datos.mensaje,
        timer: 1600,
        showConfirmButton: false,
      });
    } catch (error) {
      const mensaje = error instanceof Error ? error.message : "Intentá nuevamente.";
      Swal.fire({
        ...SWAL_BISTRO,
        icon: "error",
        title: "No se pudo crear",
        text: mensaje,
      });
    }
  };

  const renombrarCategoria = async (categoria: Categoria) => {
    const { value: nuevoNombre } = await Swal.fire<string>({
      ...SWAL_BISTRO,
      title: "Renombrar categoría",
      input: "text",
      inputLabel: "Nuevo nombre (2 a 60 caracteres)",
      inputValue: categoria.nombre,
      inputAttributes: { maxlength: "60" },
      showCancelButton: true,
      confirmButtonText: "Guardar",
      cancelButtonText: "Cancelar",
      inputValidator: (valor) => {
        const limpio = valor.trim();
        if (limpio.length < 2 || limpio.length > 60) {
          return "El nombre debe tener entre 2 y 60 caracteres";
        }
        if (limpio === categoria.nombre) {
          return "Ingresá un nombre distinto al actual";
        }
        return null;
      },
    });

    if (!nuevoNombre) return;
    setProcesando(categoria._id);
    try {
      const nombreLimpio = nuevoNombre.trim();
      const respuesta = await actualizarCategoriaAPI(categoria._id, {
        nombre: nombreLimpio,
      });
      const datos = (await respuesta.json()) as {
        mensaje?: string;
        categoria: Categoria;
      };
      if (!respuesta.ok) throw new Error(datos.mensaje);
      setCategorias((previas) =>
        ordenarCategorias(
          previas.map((categoriaItem) =>
            categoriaItem._id === categoria._id ? datos.categoria : categoriaItem
          )
        )
      );
      if (setMenus) {
        setMenus((previos) =>
          previos.map((menuItem) =>
            menuItem.categoria === categoria.nombre
              ? { ...menuItem, categoria: datos.categoria.nombre }
              : menuItem
          )
        );
      }
      Swal.fire({
        ...SWAL_BISTRO,
        icon: "success",
        title: datos.mensaje,
        timer: 1600,
        showConfirmButton: false,
      });
    } catch (error) {
      const mensaje = error instanceof Error ? error.message : "Intentá nuevamente.";
      Swal.fire({
        ...SWAL_BISTRO,
        icon: "error",
        title: "No se pudo renombrar",
        text: mensaje,
      });
    } finally {
      setProcesando(null);
    }
  };

  const alternarEstado = async (categoria: Categoria) => {
    const nuevoEstado =
      categoria.estado === ESTADOS_CATEGORIA.ACTIVA
        ? ESTADOS_CATEGORIA.INACTIVA
        : ESTADOS_CATEGORIA.ACTIVA;
    const { isConfirmed } = await Swal.fire({
      ...SWAL_BISTRO,
      icon: "question",
      title: `¿Marcar "${categoria.nombre}" como ${nuevoEstado}?`,
      text:
        nuevoEstado === ESTADOS_CATEGORIA.INACTIVA
          ? "Dejará de aparecer en los filtros de la carta."
          : "Volverá a aparecer en los filtros de la carta.",
      showCancelButton: true,
      confirmButtonText: "Sí, cambiar",
      cancelButtonText: "Cancelar",
    });
    if (!isConfirmed) return;
    setProcesando(categoria._id);
    try {
      const respuesta = await actualizarCategoriaAPI(categoria._id, {
        estado: nuevoEstado,
      });
      const datos = (await respuesta.json()) as {
        mensaje?: string;
        categoria: Categoria;
      };
      if (!respuesta.ok) throw new Error(datos.mensaje);
      setCategorias((previas) =>
        previas.map((categoriaItem) =>
          categoriaItem._id === categoria._id ? datos.categoria : categoriaItem
        )
      );
    } catch (error) {
      const mensaje = error instanceof Error ? error.message : "Intentá nuevamente.";
      Swal.fire({
        ...SWAL_BISTRO,
        icon: "error",
        title: "No se pudo actualizar",
        text: mensaje,
      });
    } finally {
      setProcesando(null);
    }
  };

  const eliminarCategoria = async (categoria: Categoria) => {
    const { isConfirmed } = await Swal.fire({
      ...SWAL_BISTRO,
      icon: "warning",
      title: `¿Eliminar "${categoria.nombre}"?`,
      text: "Solo se puede eliminar si no tiene platos asociados.",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });
    if (!isConfirmed) return;
    setProcesando(categoria._id);
    try {
      const respuesta = await borrarCategoriaAPI(categoria._id);
      const datos = (await respuesta.json()) as { mensaje?: string };
      if (!respuesta.ok) throw new Error(datos.mensaje);
      setCategorias((previas) =>
        previas.filter((categoriaItem) => categoriaItem._id !== categoria._id)
      );
      Swal.fire({
        ...SWAL_BISTRO,
        icon: "success",
        title: datos.mensaje,
        timer: 1600,
        showConfirmButton: false,
      });
    } catch (error) {
      const mensaje = error instanceof Error ? error.message : "Intentá nuevamente.";
      Swal.fire({
        ...SWAL_BISTRO,
        icon: "error",
        title: "No se pudo eliminar",
        text: mensaje,
      });
    } finally {
      setProcesando(null);
    }
  };

  return (
    <section aria-labelledby="titulo-categorias" className="space-y-5">
      <h2 id="titulo-categorias" className="flex items-center gap-2 font-display text-2xl text-cream">
        <Tags className="h-6 w-6 text-gold" aria-hidden="true" /> Categorías
      </h2>
      <form
        onSubmit={handleSubmit(crearCategoria)}
        noValidate
        className="bistro-card flex flex-col gap-3 p-4 sm:flex-row sm:items-start"
      >
        <div className="flex-1">
          <label htmlFor="nombre-categoria" className="sr-only">
            Nombre de la nueva categoría
          </label>
          <input
            id="nombre-categoria"
            placeholder="Nueva categoría (ej: Pizzas)"
            maxLength={60}
            aria-invalid={!!errors.nombre}
            className="bistro-input w-full"
            {...register("nombre", {
              required: "Ingresá un nombre",
              validate: (valor) =>
                valor.trim().length >= 2 || "Debe tener entre 2 y 60 caracteres",
            })}
          />
          {errors.nombre && (
            <p role="alert" className="mt-1 text-sm text-red-400">
              {errors.nombre.message}
            </p>
          )}
        </div>
        <button type="submit" disabled={isSubmitting} className="btn-ember disabled:opacity-60">
          <Plus className="h-4 w-4" aria-hidden="true" />{" "}
          {isSubmitting ? "Guardando..." : "Agregar"}
        </button>
      </form>
      {categorias.length === 0 ? (
        <p className="bistro-card p-6 text-center text-muted">
          Todavía no hay categorías cargadas.
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categorias.map((categoria) => {
            const activa = categoria.estado === ESTADOS_CATEGORIA.ACTIVA;
            const ocupada = procesando === categoria._id;
            return (
              <li
                key={categoria._id}
                className="bistro-card flex flex-col justify-between gap-3 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`min-w-0 break-words font-medium ${
                      activa ? "text-cream" : "text-muted line-through"
                    }`}
                  >
                    {categoria.nombre}
                  </span>
                  <button
                    type="button"
                    disabled={ocupada}
                    onClick={() => alternarEstado(categoria)}
                    aria-label={`${activa ? "Desactivar" : "Activar"} categoría ${categoria.nombre}`}
                    className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition disabled:opacity-50 ${
                      activa
                        ? "bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                        : "bg-white/10 text-muted hover:bg-white/20"
                    }`}
                  >
                    <Power className="h-3.5 w-3.5" aria-hidden="true" />{" "}
                    {activa ? "Activa" : "Inactiva"}
                  </button>
                </div>
                <div className="flex gap-2 border-t border-white/10 pt-3">
                  <button
                    type="button"
                    disabled={ocupada}
                    onClick={() => renombrarCategoria(categoria)}
                    aria-label={`Renombrar categoría ${categoria.nombre}`}
                    className="btn-outline-warm flex-1 px-3 py-1.5 text-xs"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Renombrar
                  </button>
                  <button
                    type="button"
                    disabled={ocupada}
                    onClick={() => eliminarCategoria(categoria)}
                    aria-label={`Eliminar categoría ${categoria.nombre}`}
                    className="flex items-center justify-center gap-1.5 rounded-lg border border-red-400/40 px-3 py-1.5 text-xs font-semibold text-red-300 transition hover:bg-red-500/10 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Eliminar
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};

export default TabCategoriasAdmin;
