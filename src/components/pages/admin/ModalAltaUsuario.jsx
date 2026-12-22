import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import Swal from "sweetalert2";
import { UserPlus, X } from "lucide-react";
import { crearUsuarioAdminAPI } from "../../../helpers/queries";
import { REGEX_EMAIL, REGEX_NOMBRE, REGEX_PASSWORD } from "../../../helpers/validaciones";
import { SWAL_BISTRO } from "../../../helpers/formato";
import ChecklistPassword from "../../common/ChecklistPassword";

const MensajeError = ({ error }) => error && <p role="alert" className="mt-1 text-sm text-red-400">{error.message}</p>;

const ModalAltaUsuario = ({ onCerrar, onCreado }) => {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { nombre: "", email: "", password: "", rol: "cliente", estado: "activo" } });
  const password = useWatch({ control, name: "password" });

  useEffect(() => {
    const cerrarConEscape = (e) => e.key === "Escape" && !Swal.isVisible() && onCerrar();
    const overflowPrevio = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", cerrarConEscape);
    return () => {
      document.body.style.overflow = overflowPrevio;
      window.removeEventListener("keydown", cerrarConEscape);
    };
  }, [onCerrar]);

  const crear = async (datosForm) => {
    try {
      const respuesta = await crearUsuarioAdminAPI({ ...datosForm, nombre: datosForm.nombre.trim(), email: datosForm.email.trim() });
      const datos = await respuesta.json();
      if (!respuesta.ok) throw new Error(datos.mensaje);
      onCreado(datos.usuario);
      Swal.fire({ ...SWAL_BISTRO, icon: "success", title: datos.mensaje, timer: 1600, showConfirmButton: false });
    } catch (error) {
      Swal.fire({ ...SWAL_BISTRO, icon: "error", title: "No se pudo crear el usuario", text: error.message || "Intentá nuevamente." });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 sm:items-center sm:p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="titulo-alta-usuario" className="bistro-card max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-b-none p-5 sm:rounded-b-2xl">
        <div className="flex items-center justify-between gap-3">
          <h2 id="titulo-alta-usuario" className="font-display text-2xl text-cream">Nuevo usuario</h2>
          <button type="button" onClick={onCerrar} aria-label="Cerrar" className="flex h-10 w-10 items-center justify-center rounded-full text-cream hover:text-ember">
            <X className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit(crear)} noValidate className="mt-4 space-y-4">
          <div>
            <label htmlFor="alta-nombre" className="mb-1 block text-sm text-cream">Nombre completo</label>
            <input
              id="alta-nombre"
              autoFocus
              maxLength={100}
              aria-invalid={!!errors.nombre}
              className="bistro-input w-full"
              {...register("nombre", {
                required: "El nombre es obligatorio",
                pattern: { value: REGEX_NOMBRE, message: "Solo se permiten letras y espacios" },
                validate: (valor) => valor.trim().length >= 3 || "Debe tener al menos 3 caracteres",
              })}
            />
            <MensajeError error={errors.nombre} />
          </div>
          <div>
            <label htmlFor="alta-email" className="mb-1 block text-sm text-cream">Correo electrónico</label>
            <input
              id="alta-email"
              type="email"
              maxLength={80}
              autoComplete="off"
              aria-invalid={!!errors.email}
              className="bistro-input w-full"
              {...register("email", {
                required: "El correo es obligatorio",
                pattern: { value: REGEX_EMAIL, message: "Formato de correo inválido" },
              })}
            />
            <MensajeError error={errors.email} />
          </div>
          <div>
            <label htmlFor="alta-password" className="mb-1 block text-sm text-cream">Contraseña</label>
            <input
              id="alta-password"
              type="password"
              maxLength={18}
              autoComplete="new-password"
              aria-invalid={!!errors.password}
              className="bistro-input w-full"
              {...register("password", {
                required: "La contraseña es obligatoria",
                pattern: { value: REGEX_PASSWORD, message: "La contraseña no cumple los requisitos" },
              })}
            />
            <MensajeError error={errors.password} />
            <ChecklistPassword password={password} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="alta-rol" className="mb-1 block text-sm text-cream">Rol</label>
              <select id="alta-rol" className="bistro-input w-full" {...register("rol")}>
                <option value="cliente">Cliente</option>
                <option value="admin">Administrador</option>
              </select>
            </div>
            <div>
              <label htmlFor="alta-estado" className="mb-1 block text-sm text-cream">Estado</label>
              <select id="alta-estado" className="bistro-input w-full" {...register("estado")}>
                <option value="activo">Activo</option>
                <option value="inactivo">Inactivo</option>
              </select>
            </div>
          </div>
          <button type="submit" disabled={isSubmitting} className="btn-ember w-full disabled:opacity-60">
            <UserPlus className="h-4 w-4" aria-hidden="true" /> {isSubmitting ? "Creando..." : "Crear usuario"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ModalAltaUsuario;
