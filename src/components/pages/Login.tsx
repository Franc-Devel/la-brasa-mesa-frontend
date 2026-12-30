import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { Eye, EyeOff, Flame, Loader2, LogIn } from "lucide-react";
import { ROLES, type RolUsuario } from "../../constants";
import { useAuth } from "../../context/AuthContext";
import { REGEX_EMAIL } from "../../helpers/validaciones";
import { SWAL_BISTRO } from "../../helpers/formato";
import type { Usuario } from "../../types";

interface FormularioLogin {
  email: string;
  password: string;
}

interface EstadoUbicacionLogin {
  from?: { pathname?: string };
  email?: string;
}

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const estadoUbicacion = (location.state as EstadoUbicacionLogin | null) ?? {};
  const destino = estadoUbicacion.from?.pathname || "/";
  const [verPass, setVerPass] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [emailPendiente, setEmailPendiente] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormularioLogin>({
    defaultValues: { email: estadoUbicacion.email || "", password: "" },
  });

  const rutaPostLogin = (rol: RolUsuario): string =>
    rol === ROLES.ADMIN ? "/administrador" : destino === "/login" ? "/" : destino;

  const darBienvenida = async (usuario: Usuario) => {
    await Swal.fire({
      icon: "success",
      title: `¡Bienvenido, ${usuario.nombre}!`,
      text: "Ingresaste a La Brasa & Mesa",
      timer: 1300,
      showConfirmButton: false,
      ...SWAL_BISTRO,
    });
    navigate(rutaPostLogin(usuario.rol), { replace: true });
  };

  const onSubmit = async (data: FormularioLogin) => {
    setEnviando(true);
    setEmailPendiente("");
    try {
      const email = data.email.trim();
      const respuesta = await login({ email, password: data.password });
      if (respuesta.ok && respuesta.usuario) {
        await darBienvenida(respuesta.usuario);
        return;
      }
      if (respuesta.status === 403 && respuesta.mensaje?.toLowerCase().includes("verificada")) {
        setEmailPendiente(email);
        Swal.fire({
          icon: "warning",
          title: "Cuenta pendiente de verificación",
          text: respuesta.mensaje,
          ...SWAL_BISTRO,
        });
        return;
      }
      Swal.fire({
        icon: "error",
        title: "No se pudo iniciar sesión",
        text: respuesta.mensaje || "Credenciales inválidas",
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
      setEnviando(false);
    }
  };

  return (
    <section className="mx-auto max-w-md py-8 sm:py-12">
      <div className="bistro-card p-6 shadow-2xl sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-ember/20 text-ember">
            <Flame className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Iniciar sesión</h1>
          <p className="mt-1 text-sm text-muted">
            Accedé para realizar tus pedidos o administrar la carta
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2]">
              Correo electrónico*
            </label>
            <input
              id="login-email"
              type="email"
              maxLength={80}
              placeholder="cliente@correo.com"
              className="bistro-input"
              {...register("email", {
                required: "El correo electrónico es obligatorio",
                pattern: { value: REGEX_EMAIL, message: "Ingresá un correo electrónico válido" },
              })}
            />
            {errors.email && <p role="alert" className="mt-1 text-xs text-rose-400">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="login-password" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2]">
              Contraseña*
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={verPass ? "text" : "password"}
                maxLength={18}
                placeholder="8 a 18 caracteres"
                className="bistro-input pr-10"
                {...register("password", {
                  required: "La contraseña es obligatoria",
                  minLength: { value: 8, message: "Mínimo 8 caracteres" },
                  maxLength: { value: 18, message: "Máximo 18 caracteres" },
                })}
              />
              <button
                type="button"
                onClick={() => setVerPass((visible) => !visible)}
                aria-label={verPass ? "Ocultar contraseña" : "Ver contraseña"}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-muted hover:text-white"
              >
                {verPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && <p role="alert" className="mt-1 text-xs text-rose-400">{errors.password.message}</p>}
          </div>

          <button type="submit" disabled={enviando} className="btn-ember w-full">
            {enviando ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Ingresando...
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4" /> Ingresar
              </>
            )}
          </button>
        </form>

        {emailPendiente && (
          <div className="mt-4 rounded-lg border border-amber-500/35 bg-amber-500/10 p-3 text-center text-xs text-amber-200">
            <p className="mb-1.5">Tu cuenta aún necesita verificación por código.</p>
            <Link to="/verificar" state={{ email: emailPendiente }} className="font-bold text-gold hover:underline">
              Verificar mi cuenta ahora →
            </Link>
          </div>
        )}

        <div className="mt-6 border-t border-white/10 pt-5 text-center text-sm text-muted">
          ¿Todavía no tenés cuenta?{" "}
          <Link to="/registro" className="font-bold text-gold hover:underline">
            Registrate aquí
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Login;
