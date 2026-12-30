import { useEffect, useMemo } from "react";
import {
  useWatch,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from "react-hook-form";
import { ImageUp } from "lucide-react";
import {
  MAX_BYTES_IMAGEN,
  REGEX_URL_IMAGEN,
  TIPOS_IMAGEN_PERMITIDOS,
} from "../../../helpers/validaciones";
import type { DatosFormularioMenu } from "../../../types";

interface SeccionImagenMenuProps {
  register: UseFormRegister<DatosFormularioMenu>;
  control: Control<DatosFormularioMenu>;
  errors: FieldErrors<DatosFormularioMenu>;
  imagenActual?: string;
}

const SeccionImagenMenu = ({
  register,
  control,
  errors,
  imagenActual = "",
}: SeccionImagenMenuProps) => {
  const [archivo, url] = useWatch({
    control,
    name: ["imagenArchivo", "imagenUrl"],
  });

  const vistaArchivo = useMemo(() => {
    const elegido = archivo?.[0];
    const tipoValido =
      elegido &&
      (TIPOS_IMAGEN_PERMITIDOS as readonly string[]).includes(elegido.type);
    return tipoValido ? URL.createObjectURL(elegido) : "";
  }, [archivo]);

  useEffect(() => {
    return () => {
      if (vistaArchivo) URL.revokeObjectURL(vistaArchivo);
    };
  }, [vistaArchivo]);

  const vista =
    vistaArchivo ||
    (REGEX_URL_IMAGEN.test(url?.trim() ?? "") ? url?.trim() ?? "" : imagenActual);

  return (
    <fieldset className="space-y-3">
      <legend className="mb-1 text-sm font-semibold text-cream">Imagen del plato</legend>
      {vista ? (
        <img
          src={vista}
          alt="Vista previa del plato"
          className="h-48 w-full rounded-xl object-cover"
        />
      ) : (
        <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-cream/20 text-sm text-muted">
          Sin imagen seleccionada
        </div>
      )}
      <div>
        <input
          id="imagen-archivo"
          type="file"
          accept={TIPOS_IMAGEN_PERMITIDOS.join(",")}
          className="peer sr-only"
          aria-invalid={!!errors.imagenArchivo}
          {...register("imagenArchivo", {
            validate: (lista) => {
              const elegido = lista?.[0];
              if (!elegido) return true;
              if (!(TIPOS_IMAGEN_PERMITIDOS as readonly string[]).includes(elegido.type)) {
                return "Formato no permitido: solo JPG, PNG o WebP";
              }
              return elegido.size <= MAX_BYTES_IMAGEN || "La imagen supera los 2 MB";
            },
          })}
        />
        <label
          htmlFor="imagen-archivo"
          className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-cream/20 px-4 py-3 text-sm text-cream peer-focus-visible:ring-2 peer-focus-visible:ring-gold hover:bg-white/5"
        >
          <ImageUp className="h-4 w-4 text-gold" aria-hidden="true" />{" "}
          {archivo?.[0]?.name || "Subir JPG, PNG o WebP (máx. 2 MB)"}
        </label>
        {errors.imagenArchivo && (
          <p role="alert" className="mt-1 text-sm text-red-400">
            {errors.imagenArchivo.message}
          </p>
        )}
      </div>
      <div>
        <label
          htmlFor="imagen-url"
          className="mb-1 block text-xs uppercase tracking-wider text-muted"
        >
          O pegá la URL de una imagen
        </label>
        <input
          id="imagen-url"
          type="url"
          placeholder="https://.../plato.jpg"
          className="bistro-input w-full"
          aria-invalid={!!errors.imagenUrl}
          {...register("imagenUrl", {
            validate: (valor) =>
              !valor?.trim() ||
              REGEX_URL_IMAGEN.test(valor.trim()) ||
              "Ingresá una URL que termine en .jpg, .png, .webp, .avif o .svg",
          })}
        />
        {errors.imagenUrl && (
          <p role="alert" className="mt-1 text-sm text-red-400">
            {errors.imagenUrl.message}
          </p>
        )}
      </div>
    </fieldset>
  );
};

export default SeccionImagenMenu;
