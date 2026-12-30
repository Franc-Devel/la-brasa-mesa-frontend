import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, Clock, Loader2, XCircle, type LucideIcon } from "lucide-react";
import { ESTADOS_PAGO } from "../../constants";
import { obtenerPedidoAPI } from "../../helpers/queries";
import { formatoMoneda } from "../../helpers/formato";
import type { Pedido } from "../../types";

const INTERVALO_MS = 4000;
const MAX_CONSULTAS = 15;
const TIEMPO_MAX_SOLICITUD_MS = 10000;

type VistaPago = "verificando" | "aprobado" | "rechazado" | "demorado" | "error";

interface ConfigVistaPago {
  icono: LucideIcon;
  clase: string;
  titulo: string;
  texto: string;
}

const VISTAS: Record<VistaPago, ConfigVistaPago> = {
  verificando: {
    icono: Loader2,
    clase: "animate-spin text-gold",
    titulo: "Verificando tu pago",
    texto: "Estamos esperando la confirmación de Mercado Pago.",
  },
  aprobado: {
    icono: CheckCircle2,
    clase: "text-emerald-300",
    titulo: "¡Pago aprobado!",
    texto: "Gracias. Tu pedido quedó pagado.",
  },
  rechazado: {
    icono: XCircle,
    clase: "text-red-300",
    titulo: "El pago fue rechazado",
    texto: "Podés intentarlo de nuevo o pagar en el salón.",
  },
  demorado: {
    icono: Clock,
    clase: "text-gold",
    titulo: "Tu pago sigue pendiente",
    texto: "La confirmación está demorando. Revisá el estado más tarde en Mis pedidos.",
  },
  error: {
    icono: XCircle,
    clase: "text-red-300",
    titulo: "No encontramos el pedido",
    texto: "Revisá el estado de tu pago desde Mis pedidos.",
  },
};

interface EstadoResultadoPago {
  id: string;
  pedido: Pedido | null;
  vista: VistaPago;
}

const PagoResultado = () => {
  const [params] = useSearchParams();
  const id = params.get("pedido");
  const [resultado, setResultado] = useState<EstadoResultadoPago | null>(null);
  const pedido = resultado?.id === id ? resultado.pedido : null;
  const vista: VistaPago = id
    ? resultado?.id === id
      ? resultado.vista
      : "verificando"
    : "error";

  useEffect(() => {
    if (!id) return;
    const controlador = new AbortController();
    let consultas = 0;
    let siguiente: ReturnType<typeof setTimeout> | undefined;
    let detalle: Pedido | null = null;

    const mostrar = (estadoVista: VistaPago) =>
      setResultado({ id, pedido: detalle, vista: estadoVista });

    const consultar = async () => {
      consultas += 1;
      try {
        const signal = AbortSignal.any([
          controlador.signal,
          AbortSignal.timeout(TIEMPO_MAX_SOLICITUD_MS),
        ]);
        const respuesta = await obtenerPedidoAPI(id, signal);
        if (controlador.signal.aborted) return;
        if ([400, 401, 403, 404].includes(respuesta.status)) {
          mostrar("error");
          return;
        }
        if (!respuesta.ok) throw new Error();
        detalle = (await respuesta.json()) as Pedido;
        if (controlador.signal.aborted) return;
        if (detalle.estadoPago === ESTADOS_PAGO.APROBADO) {
          mostrar("aprobado");
          return;
        }
        if (detalle.estadoPago === ESTADOS_PAGO.RECHAZADO) {
          mostrar("rechazado");
          return;
        }
        mostrar("verificando");
      } catch {
        if (controlador.signal.aborted) return;
      }
      if (consultas >= MAX_CONSULTAS) {
        mostrar("demorado");
        return;
      }
      siguiente = setTimeout(() => {
        void consultar();
      }, INTERVALO_MS);
    };

    void consultar();
    return () => {
      controlador.abort();
      if (siguiente) clearTimeout(siguiente);
    };
  }, [id]);

  const { icono: Icono, clase, titulo, texto } = VISTAS[vista];

  return (
    <section className="mx-auto max-w-lg px-4 py-16">
      <div className="bistro-card flex flex-col items-center gap-4 p-8 text-center" aria-live="polite">
        <Icono className={`h-14 w-14 ${clase}`} aria-hidden="true" />
        <h1 className="font-display text-3xl font-bold text-cream">{titulo}</h1>
        <p className="text-muted">{texto}</p>
        {pedido && (
          <p className="text-sm text-cream">
            Pedido #{pedido._id.slice(-6).toUpperCase()} ·{" "}
            <span className="font-bold text-gold">{formatoMoneda(pedido.costoTotal)}</span>
          </p>
        )}
        <div className="flex flex-wrap justify-center gap-3">
          {vista === "rechazado" && (
            <Link to={`/pago/${id}`} className="btn-ember">
              Intentar de nuevo
            </Link>
          )}
          <Link to="/pedidos" className="btn-outline-warm">
            Ver mis pedidos
          </Link>
        </div>
      </div>
    </section>
  );
};

export default PagoResultado;
