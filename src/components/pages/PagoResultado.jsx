import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, Clock, Loader2, XCircle } from "lucide-react";
import { obtenerPedidoAPI } from "../../helpers/queries";
import { formatoMoneda } from "../../helpers/formato";

const INTERVALO_MS = 4000;
const MAX_CONSULTAS = 15;

const VISTAS = {
  verificando: { icono: Loader2, clase: "animate-spin text-gold", titulo: "Verificando tu pago", texto: "Estamos esperando la confirmación de Mercado Pago." },
  aprobado: { icono: CheckCircle2, clase: "text-emerald-300", titulo: "¡Pago aprobado!", texto: "Gracias. Tu pedido quedó pagado." },
  rechazado: { icono: XCircle, clase: "text-red-300", titulo: "El pago fue rechazado", texto: "Podés intentarlo de nuevo o pagar en el salón." },
  demorado: { icono: Clock, clase: "text-gold", titulo: "Tu pago sigue pendiente", texto: "La confirmación está demorando. Revisá el estado más tarde en Mis pedidos." },
  error: { icono: XCircle, clase: "text-red-300", titulo: "No encontramos el pedido", texto: "Revisá el estado de tu pago desde Mis pedidos." },
};

const PagoResultado = () => {
  const [params] = useSearchParams();
  const id = params.get("pedido");
  const [pedido, setPedido] = useState(null);
  const [vista, setVista] = useState(id ? "verificando" : "error");

  useEffect(() => {
    if (!id) return;
    let consultas = 0;
    let vigente = true;
    let intervalo = null;
    const terminar = (resultado) => {
      vigente = false;
      clearInterval(intervalo);
      setVista(resultado);
    };
    const consultar = async () => {
      consultas += 1;
      const ultima = consultas >= MAX_CONSULTAS;
      try {
        const respuesta = await obtenerPedidoAPI(id);
        if (!vigente) return;
        if ([400, 403, 404].includes(respuesta.status)) return terminar("error");
        if (!respuesta.ok) throw new Error();
        const datos = await respuesta.json();
        if (!vigente) return;
        setPedido(datos);
        if (["aprobado", "rechazado"].includes(datos.estadoPago)) return terminar(datos.estadoPago);
      } catch {
        if (!vigente) return;
      }
      if (ultima) terminar("demorado");
    };
    intervalo = setInterval(consultar, INTERVALO_MS);
    consultar();
    return () => {
      vigente = false;
      clearInterval(intervalo);
    };
  }, [id]);

  const { icono: Icono, clase, titulo, texto } = VISTAS[vista];

  return (
    <section className="mx-auto max-w-lg px-4 py-16">
      <div className="bistro-card flex flex-col items-center gap-4 p-8 text-center" aria-live="polite">
        <Icono className={`h-14 w-14 ${clase}`} aria-hidden="true" />
        <h1 className="font-display text-3xl font-bold text-cream">{titulo}</h1>
        <p className="text-muted">{texto}</p>
        {pedido && <p className="text-sm text-cream">Pedido #{pedido._id.slice(-6).toUpperCase()} · <span className="font-bold text-gold">{formatoMoneda(pedido.costoTotal)}</span></p>}
        <div className="flex flex-wrap justify-center gap-3">
          {vista === "rechazado" && <Link to={`/pago/${id}`} className="btn-ember">Intentar de nuevo</Link>}
          <Link to="/pedidos" className="btn-outline-warm">Ver mis pedidos</Link>
        </div>
      </div>
    </section>
  );
};

export default PagoResultado;
