import { useEffect, useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import Swal from "sweetalert2";
import { LogIn, Send, UtensilsCrossed } from "lucide-react";
import { ESTADOS_MENU } from "../../constants";
import { useAuth } from "../../context/AuthContext";
import { usePedido } from "../../context/PedidoContext";
import { crearPedidoAPI, misPedidosAPI } from "../../helpers/queries";
import { formatoMoneda, SWAL_BISTRO } from "../../helpers/formato";
import type { Pedido } from "../../types";
import ItemSeleccionPedido from "./pedidos/ItemSeleccionPedido";
import HistorialPedidos from "./pedidos/HistorialPedidos";

const MAX_NOTAS = 300;

interface EstadoHistorial {
  pedidos: Pedido[];
  cargando: boolean;
  error: string;
}

const Pedidos = () => {
  const { setUsuarioLogueado, estaAutenticado, esAdmin } = useAuth();
  const { seleccion, mesa, setMesa, costoTotal, agregarMenu, restarMenu, quitarMenu, limpiarSeleccion } =
    usePedido();
  const [notas, setNotas] = useState("");
  const [errorMesa, setErrorMesa] = useState("");
  const [enviando, setEnviando] = useState(false);
  const usaBackend = estaAutenticado && !esAdmin;
  const [historial, setHistorial] = useState<EstadoHistorial>({
    pedidos: [],
    cargando: usaBackend,
    error: "",
  });

  useEffect(() => {
    if (!usaBackend) return;
    misPedidosAPI()
      .then((respuesta) => (respuesta.ok ? respuesta.json() : Promise.reject()))
      .then((pedidos: Pedido[]) => setHistorial({ pedidos, cargando: false, error: "" }))
      .catch(() =>
        setHistorial({
          pedidos: [],
          cargando: false,
          error: "No pudimos cargar tus pedidos. Intentá de nuevo más tarde.",
        })
      );
  }, [usaBackend]);

  if (esAdmin) return <Navigate to="/administrador" replace />;

  const hacerPedido = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (!mesa) {
      setErrorMesa("Ingresá tu número de mesa, del 1 al 50");
      return;
    }
    setErrorMesa("");
    if (!usaBackend) return;
    setEnviando(true);
    try {
      const respuesta = await crearPedidoAPI({
        menus: seleccion.map(({ _id, cantidad }) => ({ menuId: _id, cantidad })),
        mesa,
        notas: notas.trim(),
      });
      const datos = (await respuesta.json()) as { mensaje?: string; pedido: Pedido };
      if (!respuesta.ok) throw new Error(datos.mensaje);
      limpiarSeleccion();
      setNotas("");
      setUsuarioLogueado((previo) =>
        previo ? { ...previo, cantidadPedidos: (previo.cantidadPedidos || 0) + 1 } : previo
      );
      setHistorial((previo) => ({
        pedidos: [datos.pedido, ...previo.pedidos],
        cargando: false,
        error: "",
      }));
      Swal.fire({
        ...SWAL_BISTRO,
        icon: "success",
        title: "¡Pedido enviado!",
        text: "Ya está en la cocina. Podés ver su estado más abajo.",
      });
    } catch (error) {
      const mensaje = error instanceof Error ? error.message : "Intentá nuevamente.";
      Swal.fire({
        ...SWAL_BISTRO,
        icon: "error",
        title: "No se pudo enviar el pedido",
        text: mensaje,
      });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="font-display text-3xl font-bold text-cream sm:text-4xl">Mi pedido</h1>

      {seleccion.length === 0 ? (
        <div className="bistro-card mt-6 flex flex-col items-center gap-4 p-8 text-center">
          <p className="text-muted">Todavía no elegiste ningún plato.</p>
          <Link to="/" className="btn-ember">
            <UtensilsCrossed className="h-4 w-4" aria-hidden="true" /> Ver la carta
          </Link>
        </div>
      ) : (
        <form onSubmit={hacerPedido} noValidate className="mt-6 space-y-6">
          <ul className="space-y-4">
            {seleccion.map((item) => (
              <ItemSeleccionPedido
                key={item._id}
                item={item}
                onSumar={(menuItem) =>
                  agregarMenu({
                    ...menuItem,
                    detalle: "",
                    ingredientes: [],
                    etiquetas: [],
                    estado: ESTADOS_MENU.DISPONIBLE,
                  })
                }
                onRestar={restarMenu}
                onQuitar={quitarMenu}
              />
            ))}
          </ul>

          <div className="bistro-card grid gap-4 p-5 sm:grid-cols-[10rem_1fr]">
            <div>
              <label htmlFor="pedido-mesa" className="mb-1 block text-sm text-cream">
                Mesa
              </label>
              <input
                id="pedido-mesa"
                type="number"
                inputMode="numeric"
                min={1}
                max={50}
                placeholder="1 a 50"
                value={mesa ?? ""}
                onChange={(evento) => setMesa(evento.target.value)}
                aria-invalid={Boolean(errorMesa && !mesa)}
                aria-describedby={errorMesa && !mesa ? "error-mesa" : undefined}
                className="bistro-input w-full"
              />
              {errorMesa && !mesa && (
                <p id="error-mesa" role="alert" className="mt-1 text-sm text-red-400">
                  {errorMesa}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="pedido-notas" className="mb-1 block text-sm text-cream">
                Notas para la cocina <span className="text-muted">(opcional)</span>
              </label>
              <textarea
                id="pedido-notas"
                rows={3}
                maxLength={MAX_NOTAS}
                value={notas}
                onChange={(evento) => setNotas(evento.target.value)}
                placeholder="Ej: la carne bien cocida, sin sal"
                className="bistro-input w-full resize-y"
              />
              <p className="mt-1 text-right text-xs text-muted">
                {notas.length}/{MAX_NOTAS}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4 sm:col-span-2">
              <p className="text-cream">
                Total: <span className="text-2xl font-bold text-gold">{formatoMoneda(costoTotal)}</span>
              </p>
              {estaAutenticado ? (
                <button type="submit" disabled={enviando} className="btn-ember disabled:opacity-60">
                  <Send className="h-4 w-4" aria-hidden="true" /> {enviando ? "Enviando..." : "Hacer pedido"}
                </button>
              ) : (
                <Link to="/login" className="btn-ember">
                  <LogIn className="h-4 w-4" aria-hidden="true" /> Ingresá para pedir
                </Link>
              )}
            </div>
          </div>
        </form>
      )}

      {estaAutenticado && <HistorialPedidos {...historial} />}
    </section>
  );
};

export default Pedidos;
