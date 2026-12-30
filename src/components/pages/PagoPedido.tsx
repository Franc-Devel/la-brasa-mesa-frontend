import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";
import { ArrowLeft, CreditCard, Loader2, Store } from "lucide-react";
import { ESTADOS_PAGO, ESTADOS_PEDIDO } from "../../constants";
import { confirmarPagoSalonAPI, iniciarPagoAPI, obtenerPedidoAPI } from "../../helpers/queries";
import { formatoMoneda, SWAL_BISTRO } from "../../helpers/formato";
import type { Pedido } from "../../types";

interface RespuestaPago {
  mensaje?: string;
  checkout_url?: string;
}

const PagoPedido = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [pedido, setPedido] = useState<Pedido | null>(null);
  const [error, setError] = useState("");
  const [procesando, setProcesando] = useState(false);

  useEffect(() => {
    if (!id) return;
    obtenerPedidoAPI(id)
      .then((respuesta) => (respuesta.ok ? respuesta.json() : Promise.reject()))
      .then((datos: Pedido) => setPedido(datos))
      .catch(() => setError("No pudimos encontrar ese pedido."));
  }, [id]);

  const ejecutar = async (
    peticion: (pedidoId: string) => Promise<Response>,
    alTerminar: (datos: RespuestaPago) => void | Promise<void>
  ) => {
    if (!id) return;
    setProcesando(true);
    try {
      const respuesta = await peticion(id);
      const datos = (await respuesta.json()) as RespuestaPago;
      if (!respuesta.ok) throw new Error(datos.mensaje);
      await alTerminar(datos);
    } catch (fallo) {
      const mensaje = fallo instanceof Error ? fallo.message : "Intentá nuevamente.";
      Swal.fire({ ...SWAL_BISTRO, icon: "error", title: "No se pudo continuar", text: mensaje });
      setProcesando(false);
    }
  };

  const pagarConMercadoPago = () =>
    ejecutar(iniciarPagoAPI, ({ checkout_url }) => {
      if (!checkout_url) {
        throw new Error(
          "Mercado Pago no devolvió el enlace de pago. Podés elegir pagar en el salón."
        );
      }
      window.location.assign(checkout_url);
    });

  const pagarEnSalon = () =>
    ejecutar(confirmarPagoSalonAPI, async ({ mensaje }) => {
      await Swal.fire({ ...SWAL_BISTRO, icon: "success", title: "¡Listo!", text: mensaje });
      navigate("/pedidos");
    });

  const bloqueo =
    pedido?.estado === ESTADOS_PEDIDO.CANCELADO
      ? "Este pedido fue cancelado y no se puede pagar."
      : pedido?.estadoPago === ESTADOS_PAGO.APROBADO
        ? "Este pedido ya está pagado."
        : "";

  return (
    <section className="mx-auto max-w-xl px-4 py-12">
      <Link to="/pedidos" className="inline-flex items-center gap-2 text-sm text-muted hover:text-cream">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Volver a mis pedidos
      </Link>
      <h1 className="mt-4 font-display text-3xl font-bold text-cream">Pagar pedido</h1>
      {error ? (
        <p role="alert" className="bistro-card mt-6 p-6 text-center text-red-300">
          {error}
        </p>
      ) : !pedido ? (
        <div role="status" className="flex justify-center py-16 text-gold">
          <Loader2 className="h-8 w-8 animate-spin" aria-label="Cargando pedido" />
        </div>
      ) : (
        <div className="bistro-card mt-6 p-5">
          <h2 className="font-semibold text-cream">
            Pedido #{pedido._id.slice(-6).toUpperCase()}
            {pedido.mesa ? ` · Mesa ${pedido.mesa}` : ""}
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-cream/85">
            {pedido.menus.map((item) => (
              <li key={item.menu} className="flex justify-between gap-3">
                <span>
                  {item.cantidad} × {item.nombre}
                </span>
                <span className="text-muted">
                  {formatoMoneda(item.precioUnitario * item.cantidad)}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex items-center justify-between border-t border-white/10 pt-4 text-cream">
            Total <span className="text-2xl font-bold text-gold">{formatoMoneda(pedido.costoTotal)}</span>
          </p>
          {bloqueo ? (
            <p role="status" className="mt-4 rounded-lg bg-white/5 p-4 text-center text-sm text-muted">
              {bloqueo}
            </p>
          ) : (
            <div className="mt-5 grid gap-3">
              <button
                type="button"
                onClick={pagarConMercadoPago}
                disabled={procesando}
                className="btn-ember w-full disabled:opacity-60"
              >
                <CreditCard className="h-4 w-4" aria-hidden="true" />{" "}
                {procesando ? "Procesando..." : "Pagar con Mercado Pago"}
              </button>
              <button
                type="button"
                onClick={pagarEnSalon}
                disabled={procesando}
                className="btn-outline-warm w-full disabled:opacity-60"
              >
                <Store className="h-4 w-4" aria-hidden="true" /> Pagar en el salón
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default PagoPedido;
