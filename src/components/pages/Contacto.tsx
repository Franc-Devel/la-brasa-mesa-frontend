import { useState } from "react";
import { useForm } from "react-hook-form";
import Swal from "sweetalert2";
import { Clock, Loader2, Mail, MapPin, Phone, Send } from "lucide-react";
import { enviarContactoAPI } from "../../helpers/queries";
import { REGEX_EMAIL, REGEX_NOMBRE_PERSONA } from "../../helpers/validaciones";
import { SWAL_BISTRO } from "../../helpers/formato";

interface FormularioContacto {
  nombre: string;
  apellido: string;
  email: string;
  mensaje: string;
}

const Contacto = () => {
  const [enviando, setEnviando] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormularioContacto>();

  const onSubmit = async (data: FormularioContacto) => {
    setEnviando(true);
    try {
      const respuesta = await enviarContactoAPI({
        nombre: data.nombre.trim(),
        apellido: data.apellido.trim(),
        email: data.email.trim(),
        mensaje: data.mensaje.trim(),
      });
      const body = (await respuesta.json().catch(() => ({}))) as { mensaje?: string };
      if (respuesta.ok) {
        reset();
        Swal.fire({
          icon: "success",
          title: "¡Consulta enviada!",
          text: body.mensaje || "Recibimos tu mensaje y te responderemos a la brevedad.",
          ...SWAL_BISTRO,
        });
        return;
      }
      Swal.fire({
        icon: "error",
        title: "No se pudo enviar",
        text: body.mensaje || "Verificá los campos e intentá nuevamente.",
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
    <section className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:py-10">
      <header className="mx-auto max-w-2xl text-center">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
          Visitanos o Escribinos
        </span>
        <h1 className="mt-1 font-display text-3xl font-bold text-white sm:text-4xl">
          Contacto y Ubicación
        </h1>
        <p className="mt-2 text-sm text-muted">
          Reservas para grupos, eventos privados o consultas sobre nuestra carta sin TACC y opciones veganas.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="bistro-card p-6 sm:p-8 lg:col-span-6">
          <h2 className="mb-4 font-display text-xl font-bold text-white">Envianos un mensaje</h2>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="cont-nombre" className="mb-1.5 block text-xs font-semibold uppercase text-[#d6ccc2]">
                  Nombre*
                </label>
                <input
                  id="cont-nombre"
                  type="text"
                  maxLength={60}
                  placeholder="Ej: Lucas"
                  className="bistro-input"
                  {...register("nombre", {
                    required: "Tu nombre es obligatorio",
                    maxLength: { value: 60, message: "Máximo 60 caracteres" },
                    pattern: {
                      value: REGEX_NOMBRE_PERSONA,
                      message: "Solo letras, espacios, apóstrofes o guiones",
                    },
                    validate: (valor) => valor.trim().length >= 2 || "Mínimo 2 caracteres",
                  })}
                />
                {errors.nombre && (
                  <p role="alert" className="mt-1 text-xs text-rose-400">
                    {errors.nombre.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="cont-apellido" className="mb-1.5 block text-xs font-semibold uppercase text-[#d6ccc2]">
                  Apellido*
                </label>
                <input
                  id="cont-apellido"
                  type="text"
                  maxLength={60}
                  placeholder="Ej: O'Donnell"
                  className="bistro-input"
                  {...register("apellido", {
                    required: "Tu apellido es obligatorio",
                    maxLength: { value: 60, message: "Máximo 60 caracteres" },
                    pattern: {
                      value: REGEX_NOMBRE_PERSONA,
                      message: "Solo letras, espacios, apóstrofes o guiones",
                    },
                    validate: (valor) => valor.trim().length >= 2 || "Mínimo 2 caracteres",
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
              <label htmlFor="cont-email" className="mb-1.5 block text-xs font-semibold uppercase text-[#d6ccc2]">
                Tu email*
              </label>
              <input
                id="cont-email"
                type="email"
                maxLength={80}
                placeholder="lucas@correo.com"
                className="bistro-input"
                {...register("email", {
                  required: "Tu correo es obligatorio",
                  pattern: { value: REGEX_EMAIL, message: "Formato de email inválido" },
                })}
              />
              {errors.email && (
                <p role="alert" className="mt-1 text-xs text-rose-400">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="cont-mensaje" className="mb-1.5 block text-xs font-semibold uppercase text-[#d6ccc2]">
                Consulta*
              </label>
              <textarea
                id="cont-mensaje"
                rows={4}
                maxLength={600}
                placeholder="Contanos en qué podemos ayudarte..."
                className="bistro-input resize-y"
                {...register("mensaje", {
                  required: "El mensaje es obligatorio",
                  minLength: { value: 10, message: "Mínimo 10 caracteres" },
                  maxLength: { value: 600, message: "Máximo 600 caracteres" },
                })}
              />
              {errors.mensaje && (
                <p role="alert" className="mt-1 text-xs text-rose-400">
                  {errors.mensaje.message}
                </p>
              )}
            </div>

            <button type="submit" disabled={enviando} className="btn-ember w-full">
              {enviando ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Enviando...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" /> Enviar consulta
                </>
              )}
            </button>
          </form>
        </div>

        <div className="space-y-6 lg:col-span-6">
          <div className="bistro-card grid grid-cols-1 gap-4 p-6 text-sm sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-ember" aria-hidden="true" />
              <div>
                <strong className="block text-white">Dirección</strong>
                <span className="text-muted">General Paz 576, San Miguel de Tucumán</span>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-ember" aria-hidden="true" />
              <div>
                <strong className="block text-white">Teléfono</strong>
                <span className="text-muted">+54 381 555-0190</span>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-ember" aria-hidden="true" />
              <div>
                <strong className="block text-white">Email</strong>
                <span className="text-muted">contacto@labrasaymesa.com</span>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-ember" aria-hidden="true" />
              <div>
                <strong className="block text-white">Horarios</strong>
                <span className="text-muted">Mar a Dom desde las 12:00 hs</span>
              </div>
            </div>
          </div>

          <div className="bistro-card h-[300px] overflow-hidden p-0 sm:h-[340px]">
            <iframe
              title="Ubicación de La Brasa & Mesa en San Miguel de Tucumán"
              src="https://www.openstreetmap.org/export/embed.html?bbox=-65.2130%2C-26.8390%2C-65.2020%2C-26.8320&layer=mapnik&marker=-26.8367%2C-65.2072"
              className="h-full w-full border-0"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contacto;
