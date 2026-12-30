import { Link } from "react-router-dom";
import { Clock, MapPin, ShoppingBag, UtensilsCrossed } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import { usePedido } from "../../../context/PedidoContext";

const FONDO_HERO =
  "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1600&q=70&auto=format&fit=crop";

const HeroRestaurante = () => {
  const { esAdmin } = useAuth();
  const { mesa, setMesa } = usePedido();

  return (
    <section
      className="relative isolate overflow-hidden bg-espresso bg-cover bg-center"
      style={{ backgroundImage: `url(${FONDO_HERO})` }}
    >
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-espresso/80 via-espresso/85 to-espresso" aria-hidden="true" />
      <div className="mx-auto flex max-w-5xl flex-col items-center px-4 py-20 text-center sm:py-28">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">
          Parrilla &amp; cocina de autor
        </p>
        <h1 className="mt-4 font-display text-4xl font-bold text-cream sm:text-6xl">
          La Brasa &amp; Mesa
        </h1>
        <p className="mt-4 max-w-xl text-base text-cream/85 sm:text-lg">
          Cortes a las brasas, pastas caseras y postres de la casa. Elegí tus platos desde la mesa y los llevamos a tu lugar.
        </p>
        <ul className="mt-6 flex flex-col gap-2 text-sm text-cream/80 sm:flex-row sm:gap-6">
          <li className="flex items-center justify-center gap-2">
            <Clock className="h-4 w-4 text-gold" aria-hidden="true" /> Mar a Dom · 12 a 16 h y 20 a 00 h
          </li>
          <li className="flex items-center justify-center gap-2">
            <MapPin className="h-4 w-4 text-gold" aria-hidden="true" /> General Paz 576, San Miguel de Tucumán
          </li>
        </ul>
        <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <a href="#carta" className="btn-ember">
            <UtensilsCrossed className="h-4 w-4" aria-hidden="true" /> Ver la carta
          </a>
          {!esAdmin && (
            <Link to="/pedidos" className="btn-outline-warm">
              <ShoppingBag className="h-4 w-4" aria-hidden="true" /> Mi pedido
            </Link>
          )}
        </div>
        {!esAdmin && (
          <div className="mt-8 w-full max-w-xs">
            <label htmlFor="hero-mesa" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cream/80">
              ¿En qué mesa estás?
            </label>
            <input
              id="hero-mesa"
              type="number"
              inputMode="numeric"
              min={1}
              max={50}
              placeholder="Número de mesa (1 a 50)"
              value={mesa ?? ""}
              onChange={(evento) => setMesa(evento.target.value)}
              className="bistro-input text-center"
            />
            <p className="mt-1.5 text-xs text-cream/70" aria-live="polite">
              {mesa ? `Tu pedido va a la mesa ${mesa}` : "Ingresá un número del 1 al 50"}
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default HeroRestaurante;
