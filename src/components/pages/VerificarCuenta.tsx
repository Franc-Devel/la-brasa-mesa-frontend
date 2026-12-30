import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { Loader2, MailCheck, RefreshCw } from "lucide-react";
import { reenviarCodigoAPI, verificarCuentaAPI } from "../../helpers/queries";
import { REGEX_EMAIL } from "../../helpers/validaciones";
import { SWAL_BISTRO } from "../../helpers/formato";

interface FormularioVerificar {
  email: string;
  codigo: string;
}

const VerificarCuenta = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const estadoUbicacion = (location.state as { email?: string } | null) ?? {};
  const [enviando, setEnviando] = useState(false);
  const [reenviando, setReenviando] = useState(false);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<FormularioVerificar>({
    defaultValues: { email: estadoUbicacion.email || "", codigo: "" },
  });

  const onSubmit = async (data: FormularioVerificar) => {
    setEnviando(true);
    try {
      const email = data.email.trim();
      const respuesta = await verificarCuentaAPI(email, data.codigo.trim());
      const body = (await respuesta.json().catch(() => ({}))) as { mensaje?: string };
      if (respuesta.ok) {
        await Swal.fire({
          icon: "success",
          title: "¡Cuenta verificada!",
          text: body.mensaje || "Tu cuenta ya está activa.",
          ...SWAL_BISTRO,
        });
        navigate("/login", { state: { email } });
        return;
      }
      Swal.fire({
        icon: "error",
        title: "Código inválido",
        text: body.mensaje || "Revisá el código o solicitá uno nuevo.",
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

  const handleReenviar = async () => {
    const email = getValues("email")?.trim();
    if (!email || !REGEX_EMAIL.test(email)) {
      Swal.fire({
        icon: "warning",
        title: "Email requerido",
        text: "Ingresá un correo válido para reenviar el código.",
        ...SWAL_BISTRO,
      });
      return;
    }
    setReenviando(true);
    try {
      const respuesta = await reenviarCodigoAPI(email);
      const body = (await respuesta.json().catch(() => ({}))) as { mensaje?: string };
      Swal.fire({
        icon: respuesta.ok ? "info" : "error",
        title: respuesta.ok ? "Código reenviado" : "No se pudo reenviar",
        text: body.mensaje || "Intentá nuevamente en unos minutos.",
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
      setReenviando(false);
    }
  };

  return (
    <section className="mx-auto max-w-md px-4 py-8 sm:py-12">
      <div className="bistro-card p-6 shadow-2xl sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gold/20 text-gold">
            <MailCheck className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-white">Verificá tu cuenta</h1>
          <p className="mt-1 text-sm text-muted">
            Ingresá el código de 6 dígitos que enviamos a tu email
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <label htmlFor="ver-email" className="mb-1.5 block text-xs font-semibold uppercase text-[#d6ccc2]">
              Correo electrónico*
            </label>
            <input
              id="ver-email"
              type="email"
              maxLength={80}
              placeholder="cliente@correo.com"
              className="bistro-input"
              {...register("email", {
                required: "El correo es obligatorio",
                pattern: { value: REGEX_EMAIL, message: "Correo inválido" },
              })}
            />
            {errors.email && <p role="alert" className="mt-1 text-xs text-rose-400">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="ver-codigo" className="mb-1.5 block text-xs font-semibold uppercase text-[#d6ccc2]">
              Código de 6 dígitos*
            </label>
            <input
              id="ver-codigo"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="000000"
              className="bistro-input text-center text-xl font-bold tracking-[0.4em]"
              {...register("codigo", {
                required: "El código es obligatorio",
                pattern: { value: /^\d{6}$/, message: "Debe contener exactamente 6 dígitos" },
              })}
            />
            {errors.codigo && <p role="alert" className="mt-1 text-xs text-rose-400">{errors.codigo.message}</p>}
          </div>

          <button type="submit" disabled={enviando} className="btn-ember w-full">
            {enviando ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Verificando...
              </>
            ) : (
              "Activar cuenta"
            )}
          </button>
        </form>

        <div className="mt-5 space-y-2 border-t border-white/10 pt-4 text-center">
          <button
            type="button"
            disabled={reenviando}
            onClick={handleReenviar}
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-gold hover:underline disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${reenviando ? "animate-spin" : ""}`} />
            Solicitar un nuevo código
          </button>
          <p className="text-xs text-muted">
            <Link to="/login" className="hover:text-white">
              Volver a iniciar sesión
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
};

export default VerificarCuenta;
