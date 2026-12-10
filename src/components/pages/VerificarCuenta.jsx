import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { CheckCircle2, Loader2, MailCheck, RefreshCw } from "lucide-react";
import { reenviarCodigoAPI, verificarCuentaAPI } from "../../helpers/usuariosApi";
import { REGEX_EMAIL } from "../../helpers/validaciones";
import { SWAL_BISTRO } from "../../helpers/formato";

const VerificarCuenta = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const emailInicial = typeof location.state?.email === "string" ? location.state.email.trim() : "";

  const [verificando, setVerificando] = useState(false);
  const [reenviando, setReenviando] = useState(false);

  const {
    register,
    handleSubmit,
    trigger,
    getValues,
    formState: { errors },
  } = useForm({
    defaultValues: { email: emailInicial, codigo: "" },
  });

  const ocupado = verificando || reenviando;

  const onSubmit = async (data) => {
    setVerificando(true);
    try {
      const email = data.email.trim();
      const codigo = data.codigo.trim();
      const res = await verificarCuentaAPI(email, codigo);
      const body = await res.json().catch(() => ({}));

      if (res.status === 200) {
        await Swal.fire({
          icon: "success",
          title: "¡Cuenta verificada!",
          text: body.mensaje || "Cuenta verificada con éxito, ya podés iniciar sesión.",
          timer: 1600,
          showConfirmButton: false,
          ...SWAL_BISTRO,
        });
        navigate("/login", { replace: true, state: { email } });
        return;
      }

      Swal.fire({
        icon: "error",
        title: "No se pudo verificar la cuenta",
        text: body.mensaje || "Verificá el correo electrónico y el código ingresado.",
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
      setVerificando(false);
    }
  };

  const manejarReenvio = async () => {
    const emailValido = await trigger("email");
    if (!emailValido) return;

    setReenviando(true);
    try {
      const email = getValues("email").trim();
      const res = await reenviarCodigoAPI(email);
      const body = await res.json().catch(() => ({}));

      if (res.status === 200) {
        Swal.fire({
          icon: "success",
          title: "Código reenviado",
          text: body.mensaje || "Nuevo código enviado. Revisá tu correo electrónico.",
          ...SWAL_BISTRO,
        });
        return;
      }

      Swal.fire({
        icon: "error",
        title: "No se pudo reenviar el código",
        text: body.mensaje || "No se pudo generar un nuevo código de verificación.",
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
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-ember/20 text-ember">
            <MailCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Verificar cuenta</h1>
          <p className="mt-1 text-sm text-muted">
            Ingresá tu correo y el código de 6 dígitos que te enviamos para activar tu cuenta
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="verificar-email"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2]"
            >
              Correo electrónico*
            </label>
            <input
              id="verificar-email"
              type="email"
              maxLength={80}
              placeholder="cliente@correo.com"
              className="bistro-input"
              {...register("email", {
                required: "El correo electrónico es obligatorio",
                pattern: { value: REGEX_EMAIL, message: "Ingresá un correo electrónico válido" },
              })}
            />
            {errors.email && (
              <p role="alert" className="mt-1 text-xs text-rose-400">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="verificar-codigo"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2]"
            >
              Código de verificación*
            </label>
            <input
              id="verificar-codigo"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="Ej: 123456"
              className="bistro-input text-center font-mono text-lg tracking-[0.35em]"
              {...register("codigo", {
                required: "El código de verificación es obligatorio",
                validate: (valor) =>
                  /^\d{6}$/.test(valor.trim()) || "El código debe tener exactamente 6 dígitos numéricos",
              })}
            />
            {errors.codigo && (
              <p role="alert" className="mt-1 text-xs text-rose-400">
                {errors.codigo.message}
              </p>
            )}
          </div>

          <button type="submit" disabled={ocupado} className="btn-ember w-full cursor-pointer">
            {verificando ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Verificando...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Confirmar verificación
              </>
            )}
          </button>

          <button
            type="button"
            disabled={ocupado}
            onClick={manejarReenvio}
            className="btn-outline-warm w-full cursor-pointer"
          >
            {reenviando ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Enviando nuevo código...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4" aria-hidden="true" /> Solicitar un nuevo código
              </>
            )}
          </button>
        </form>

        <div className="mt-6 border-t border-white/10 pt-5 text-center text-sm text-muted">
          ¿Ya verificaste tu cuenta?{" "}
          <Link to="/login" className="font-bold text-gold hover:underline">
            Iniciar sesión
          </Link>
        </div>
      </div>
    </section>
  );
};

export default VerificarCuenta;
