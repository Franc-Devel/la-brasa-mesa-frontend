import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { crearMenuAPI, editarMenuAPI, listarCategoriasAPI, obtenerMenuPorIdAPI } from "../../../helpers/queries";
import { ETIQUETAS_MENU } from "../../../helpers/validaciones";
import { SWAL_BISTRO } from "../../../helpers/formato";
import SeccionImagenMenu from "./SeccionImagenMenu";

const MensajeError = ({ campo }) => (campo ? <p role="alert" className="mt-1 text-sm text-red-400">{campo.message}</p> : null);

const FormularioMenu = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [categorias, setCategorias] = useState([]);
  const [imagenActual, setImagenActual] = useState("");
  const [cargando, setCargando] = useState(Boolean(id));
  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { estado: "disponible", etiquetas: [] } });

  useEffect(() => {
    listarCategoriasAPI()
      .then((r) => (r.ok ? r.json() : []))
      .then(setCategorias)
      .catch(() => setCategorias([]));
  }, []);

  useEffect(() => {
    if (!id) return;
    obtenerMenuPorIdAPI(id)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((menu) => {
        ["nombre", "precio", "estado", "categoria", "detalle", "etiquetas"].forEach((campo) => setValue(campo, menu[campo]));
        setValue("ingredientes", (menu.ingredientes ?? []).join(", "));
        setImagenActual(menu.imagen);
      })
      .catch(async () => {
        await Swal.fire({ ...SWAL_BISTRO, icon: "error", title: "No encontramos ese plato" });
        navigate("/administrador", { replace: true });
      })
      .finally(() => setCargando(false));
  }, [id, setValue, navigate]);

  const guardar = async (datos) => {
    if (!id && !datos.imagenArchivo?.[0] && !datos.imagenUrl?.trim()) {
      setError("imagenUrl", { message: "Subí una imagen o pegá una URL" });
      return;
    }
    try {
      const menu = { ...datos, etiquetas: Array.isArray(datos.etiquetas) ? datos.etiquetas : [] };
      const respuesta = await (id ? editarMenuAPI(id, menu) : crearMenuAPI(menu));
      const cuerpo = await respuesta.json();
      if (!respuesta.ok) throw new Error(cuerpo.mensaje);
      await Swal.fire({ ...SWAL_BISTRO, icon: "success", title: cuerpo.mensaje, timer: 1500, showConfirmButton: false });
      navigate("/administrador");
    } catch (error) {
      Swal.fire({ ...SWAL_BISTRO, icon: "error", title: "No se pudo guardar", text: error.message || "Intentá nuevamente." });
    }
  };

  if (cargando)
    return (
      <div role="status" className="flex justify-center py-24 text-gold">
        <Loader2 className="h-8 w-8 animate-spin" aria-label="Cargando plato" />
      </div>
    );

  return (
    <section className="mx-auto max-w-4xl px-4 py-10">
      <Link to="/administrador" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-cream">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Volver al panel
      </Link>
      <h1 className="mt-3 font-display text-3xl font-bold text-cream">{id ? "Editar plato" : "Nuevo plato"}</h1>

      <form onSubmit={handleSubmit(guardar)} noValidate className="bistro-card mt-6 grid gap-6 p-5 md:grid-cols-2">
        <div className="space-y-4">
          <div>
            <label htmlFor="menu-nombre" className="mb-1 block text-sm text-cream">Nombre</label>
            <input
              id="menu-nombre"
              maxLength={100}
              className="bistro-input w-full"
              aria-invalid={!!errors.nombre}
              {...register("nombre", {
                required: "El nombre es obligatorio",
                validate: (v) => (v.trim().length >= 3 && v.trim().length <= 100) || "Debe tener entre 3 y 100 caracteres",
              })}
            />
            <MensajeError campo={errors.nombre} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="menu-precio" className="mb-1 block text-sm text-cream">Precio ($)</label>
              <input
                id="menu-precio"
                type="number"
                inputMode="numeric"
                min={50}
                max={1000000}
                className="bistro-input w-full"
                aria-invalid={!!errors.precio}
                {...register("precio", {
                  required: "El precio es obligatorio",
                  min: { value: 50, message: "Mínimo $50" },
                  max: { value: 1000000, message: "Máximo $1.000.000" },
                })}
              />
              <MensajeError campo={errors.precio} />
            </div>
            <div>
              <label htmlFor="menu-estado" className="mb-1 block text-sm text-cream">Estado</label>
              <select id="menu-estado" className="bistro-input w-full" {...register("estado")}>
                <option value="disponible">Disponible</option>
                <option value="no_disponible">No disponible</option>
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="menu-categoria" className="mb-1 block text-sm text-cream">Categoría</label>
            <select id="menu-categoria" className="bistro-input w-full" aria-invalid={!!errors.categoria} {...register("categoria", { required: "Elegí una categoría" })}>
              <option value="">Seleccioná una categoría</option>
              {categorias.map((c) => <option key={c._id} value={c.nombre}>{c.nombre}</option>)}
            </select>
            <MensajeError campo={errors.categoria} />
          </div>
          <div>
            <label htmlFor="menu-detalle" className="mb-1 block text-sm text-cream">Descripción</label>
            <textarea
              id="menu-detalle"
              rows={4}
              maxLength={500}
              className="bistro-input w-full resize-y"
              aria-invalid={!!errors.detalle}
              {...register("detalle", {
                required: "La descripción es obligatoria",
                validate: (v) => (v.trim().length >= 10 && v.trim().length <= 500) || "Debe tener entre 10 y 500 caracteres",
              })}
            />
            <MensajeError campo={errors.detalle} />
          </div>
          <div>
            <label htmlFor="menu-ingredientes" className="mb-1 block text-sm text-cream">Ingredientes <span className="text-muted">(separados por coma)</span></label>
            <input id="menu-ingredientes" placeholder="Bife, chimichurri, papas" className="bistro-input w-full" {...register("ingredientes")} />
          </div>
          <fieldset>
            <legend className="mb-2 text-sm text-cream">Etiquetas dietarias</legend>
            <div className="flex flex-wrap gap-2">
              {ETIQUETAS_MENU.map((etiqueta) => (
                <label key={etiqueta} className="flex cursor-pointer items-center gap-1.5 rounded-full border border-cream/15 px-3 py-1 text-xs text-cream has-[:checked]:border-ember has-[:checked]:bg-ember/15">
                  <input type="checkbox" value={etiqueta} className="accent-ember" {...register("etiquetas")} /> {etiqueta}
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="flex flex-col gap-4">
          <SeccionImagenMenu register={register} control={control} errors={errors} imagenActual={imagenActual} />
          <button type="submit" disabled={isSubmitting} className="btn-ember mt-auto disabled:opacity-60">
            <Save className="h-4 w-4" aria-hidden="true" /> {isSubmitting ? "Guardando..." : "Guardar plato"}
          </button>
        </div>
      </form>
    </section>
  );
};

export default FormularioMenu;
