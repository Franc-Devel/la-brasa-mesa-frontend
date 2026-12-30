import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { Eye, EyeOff, Loader2, UserPlus } from "lucide-react";
import { registrarUsuarioAPI } from "../../helpers/queries";
import {
  REGEX_EMAIL,
  REGEX_NOMBRE_PERSONA,
  REGEX_PASSWORD,
} from "../../helpers/validaciones";
import { SWAL_BISTRO } from "../../helpers/formato";
import ChecklistPassword from "../common/ChecklistPassword";

interface FormularioRegistro {
  nombre: string;
  apellido: string;
  email: string;
  password: string;
  confirmar: string;
}

const Registro = () => {
  const navigate = useNavigate();
  const [verPass, setVerPass] = useState(false);
  const [verRep, setVerRep] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<FormularioRegistro>();

  const passwordActual = useWatch({
    control,
    name: "password",
    defaultValue: "",
  });

  const onSubmit = async (data: FormularioRegistro) => {
    setEnviando(true);
    try {
      const email = data.email.trim();
      const respuesta = await registrarUsuarioAPI({
        nombre: data.nombre.trim(),
        apellido: data.apellido.trim(),
        email,
        password: data.password,
      });
      const body = (await respuesta.json().catch(() => ({}))) as {
        mensaje?: string;
      };

      if (respuesta.status === 201) {
        await Swal.fire({
          icon: "success",
          title: "¡Registro exitoso!",
          text:
            body.mensaje ||
            "Enviamos un correo con tu código de verificación de 6 dígitos.",
          ...SWAL_BISTRO,
        });
        navigate("/verificar", { state: { email } });
        return;
      }

      Swal.fire({
        icon: respuesta.status === 409 ? "warning" : "error",
        title:
          respuesta.status === 409
            ? "Correo ya registrado"
            : "Error en el registro",
        text: body.mensaje || "Revisá los datos e intentá nuevamente.",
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
    <section className="mx-auto max-w-md px-4 py-8 sm:py-10">
      <div className="bistro-card p-6 shadow-2xl sm:p-8">
        <div className="mb-6 text-center">
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Crear cuenta
          </h1>
          <p className="mt-1 text-sm text-muted">
            Registrate para ordenar tus platos favoritos en La Brasa &amp; Mesa
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="reg-nombre"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2]"
              >
                Nombre*
              </label>
              <input
                id="reg-nombre"
                type="text"
                maxLength={60}
                placeholder="Ej: Mario Ernesto"
                className="bistro-input"
                {...register("nombre", {
                  required: "El nombre es obligatorio",
                  maxLength: { value: 60, message: "Máximo 60 caracteres" },
                  pattern: {
                    value: REGEX_NOMBRE_PERSONA,
                    message: "Solo letras, espacios, apóstrofes o guiones",
                  },
                  validate: (valor) =>
                    valor.trim().length >= 2 || "Mínimo 2 caracteres",
                })}
              />
              {errors.nombre && (
                <p role="alert" className="mt-1 text-xs text-rose-400">
                  {errors.nombre.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-apellido"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2]"
              >
                Apellido*
              </label>
              <input
                id="reg-apellido"
                type="text"
                maxLength={60}
                placeholder="Ej: O'Donnell"
                className="bistro-input"
                {...register("apellido", {
                  required: "El apellido es obligatorio",
                  maxLength: { value: 60, message: "Máximo 60 caracteres" },
                  pattern: {
                    value: REGEX_NOMBRE_PERSONA,
                    message: "Solo letras, espacios, apóstrofes o guiones",
                  },
                  validate: (valor) =>
                    valor.trim().length >= 2 || "Mínimo 2 caracteres",
                })}
              />
              {errors.apellido && (
                <p role="alert" className="mt-1 text-xs text-rose-400">
                  {errors.apellido.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="reg-email"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2]"
            >
              Correo electrónico*
            </label>
            <input
              id="reg-email"
              type="email"
              maxLength={80}
              placeholder="maria@correo.com"
              className="bistro-input"
              {...register("email", {
                required: "El correo electrónico es obligatorio",
                pattern: {
                  value: REGEX_EMAIL,
                  message: "Formato de correo electrónico inválido",
                },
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
              htmlFor="reg-pass"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2]"
            >
              Contraseña*
            </label>
            <div className="relative">
              <input
                id="reg-pass"
                type={verPass ? "text" : "password"}
                maxLength={18}
                placeholder="8 a 18 caracteres"
                className="bistro-input pr-10"
                {...register("password", {
                  required: "La contraseña es obligatoria",
                  pattern: {
                    value: REGEX_PASSWORD,
                    message:
                      "Debe incluir mayúscula, minúscula, número y símbolo (8-18 chars)",
                  },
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
            {errors.password && (
              <p role="alert" className="mt-1 text-xs text-rose-400">
                {errors.password.message}
              </p>
            )}
            <ChecklistPassword password={passwordActual} />
          </div>

          <div>
            <label
              htmlFor="reg-rep"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#d6ccc2]"
            >
              Confirmar contraseña*
            </label>
            <div className="relative">
              <input
                id="reg-rep"
                type={verRep ? "text" : "password"}
                maxLength={18}
                placeholder="Repetí tu contraseña"
                className="bistro-input pr-10"
                {...register("confirmar", {
                  required: "Debés confirmar la contraseña",
                  validate: (valor) =>
                    valor === passwordActual || "Las contraseñas no coinciden",
                })}
              />
              <button
                type="button"
                onClick={() => setVerRep((visible) => !visible)}
                aria-label={verRep ? "Ocultar confirmación" : "Ver confirmación"}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-muted hover:text-white"
              >
                {verRep ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.confirmar && (
              <p role="alert" className="mt-1 text-xs text-rose-400">
                {errors.confirmar.message}
              </p>
            )}
          </div>

          <button type="submit" disabled={enviando} className="btn-ember w-full">
            {enviando ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Creando cuenta...
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" /> Crear cuenta
              </>
            )}
          </button>
        </form>

        <div className="mt-6 border-t border-white/10 pt-5 text-center text-sm text-muted">
          ¿Ya tenés cuenta?{" "}
          <Link to="/login" className="font-bold text-gold hover:underline">
            Iniciar sesión
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Registro;
