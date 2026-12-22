import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { Loader2, LogOut, Save, ShoppingBag, User } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { actualizarPerfilAPI } from "../../helpers/queries";
import { REGEX_NOMBRE, REGEX_PASSWORD } from "../../helpers/validaciones";
import { SWAL_BISTRO } from "../../helpers/formato";

const Cuenta = () => {
  const { usuarioLogueado, setUsuarioLogueado, logout } = useAuth();
  const navigate = useNavigate();
  const [guardando, setGuardando] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      nombre: usuarioLogueado?.nombre || "",
      password: "",
    },
  });

  const onSubmit = async (data) => {
    setGuardando(true);
    try {
      const payload = { nombre: data.nombre.trim() };
      if (data.password.trim()) payload.password = data.password.trim();

      const res = await actualizarPerfilAPI(payload);
      const body = await res.json().catch(() => ({}));
      if (res.status === 200 && body.usuario) {
        setUsuarioLogueado(body.usuario);
        reset({ nombre: body.usuario.nombre, password: "" });
        Swal.fire({
          icon: "success",
          title: "Perfil actualizado",
          text: body.mensaje || "Tus datos fueron actualizados correctamente.",
          timer: 1800,
          showConfirmButton: false,
          ...SWAL_BISTRO,
        });
        return;
      }
      Swal.fire({
        icon: "error",
        title: "Error al guardar",
        text: body.mensaje || "No se pudo actualizar tu cuenta.",
        ...SWAL_BISTRO,
      });
    } catch {
      Swal.fire({
        icon: "error",
        title: "Error de conexión",
        text: "No se pudo conectar con el servidor.",
        ...SWAL_BISTRO,
      });
    } finally {
      setGuardando(false);
    }
  };

  const handleCerrarSesion = async () => {
    await logout();
    navigate("/", { replace: true });
  };

  return (
    <section className="mx-auto max-w-2xl space-y-6 px-4 py-6">
      <div className="bistro-card flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-ember/20 text-gold">
            <User className="h-7 w-7" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-white">
              {usuarioLogueado?.nombre}
            </h1>
            <p className="text-sm text-muted">{usuarioLogueado?.email}</p>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded bg-white/10 px-2 py-0.5 font-bold uppercase text-gold">
                {usuarioLogueado?.rol}
              </span>
              <span className="inline-flex items-center gap-1 text-[#d6ccc2]">
                <ShoppingBag className="h-3.5 w-3.5 text-ember" aria-hidden="true" />
                {usuarioLogueado?.cantidadPedidos || 0} pedido(s) realizados
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCerrarSesion}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-rose-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-rose-700"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" /> Cerrar sesión
        </button>
      </div>

      <div className="bistro-card p-6">
        <h2 className="mb-4 font-display text-xl font-bold text-white">Editar mis datos</h2>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <label htmlFor="cuenta-nombre" className="mb-1.5 block text-xs font-semibold uppercase text-[#d6ccc2]">
              Nombre completo*
            </label>
            <input
              id="cuenta-nombre"
              type="text"
              maxLength={100}
              className="bistro-input"
              {...register("nombre", {
                required: "El nombre es obligatorio",
                minLength: { value: 3, message: "Mínimo 3 caracteres" },
                maxLength: { value: 100, message: "Máximo 100 caracteres" },
                pattern: { value: REGEX_NOMBRE, message: "Solo se permiten letras y espacios" },
                validate: (v) => v.trim().length >= 3 || "Mínimo 3 caracteres",
              })}
            />
            {errors.nombre && <p role="alert" className="mt-1 text-xs text-rose-400">{errors.nombre.message}</p>}
          </div>

          <div>
            <label htmlFor="cuenta-pass" className="mb-1.5 block text-xs font-semibold uppercase text-[#d6ccc2]">
              Nueva contraseña (opcional)
            </label>
            <input
              id="cuenta-pass"
              type="password"
              maxLength={18}
              placeholder="Dejá vacío para mantener tu clave actual"
              className="bistro-input"
              {...register("password", {
                validate: (v) =>
                  !v?.trim() ||
                  REGEX_PASSWORD.test(v.trim()) ||
                  "8-18 caracteres con mayúscula, minúscula, número y símbolo",
              })}
            />
            {errors.password && <p role="alert" className="mt-1 text-xs text-rose-400">{errors.password.message}</p>}
          </div>

          <button type="submit" disabled={guardando} className="btn-ember">
            {guardando ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Guardando...</>
            ) : (
              <><Save className="h-4 w-4" /> Guardar cambios</>
            )}
          </button>
        </form>
      </div>
    </section>
  );
};

export default Cuenta;
