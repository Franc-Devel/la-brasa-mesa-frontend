export const FALLBACK_PLATO =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80&auto=format&fit=crop";

export const formatoMoneda = (valor: number | string | undefined): string =>
  `$${Number(valor || 0).toLocaleString("es-AR", { maximumFractionDigits: 0 })}`;

export const formatoFecha = (iso: string | Date): string =>
  new Date(iso).toLocaleString("es-AR", { dateStyle: "short", timeStyle: "short" });

export const nombreCompletoUsuario = (
  usuario?: { nombre?: string; apellido?: string } | null
): string => [usuario?.nombre, usuario?.apellido].filter(Boolean).join(" ").trim();

export const SWAL_BISTRO = {
  background: "#1f1a17",
  color: "#faf6f0",
  confirmButtonColor: "#d95d39",
  cancelButtonColor: "#443a33",
} as const;
