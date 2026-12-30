import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ChevronRight, Menu as IconoMenu, ShoppingBag, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { usePedido } from "../../context/PedidoContext";
import { formatoMoneda } from "../../helpers/formato";

interface EnlaceMovil {
  to: string;
  texto: string;
  end?: boolean;
}

const claseEnlace = ({ isActive }: { isActive: boolean }) =>
  `block rounded-lg px-4 py-3 text-base font-medium ${isActive ? "bg-white/5 text-gold" : "text-cream/85 hover:bg-white/5"}`;

const MenuMovil = () => {
  const { esAdmin } = useAuth();
  const { totalUnidades, costoTotal } = usePedido();
  const { pathname } = useLocation();
  const [abierto, setAbierto] = useState(false);
  const cerrar = () => setAbierto(false);

  useEffect(() => {
    if (!abierto) return;
    const cerrarConEscape = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") setAbierto(false);
    };
    window.addEventListener("keydown", cerrarConEscape);
    return () => window.removeEventListener("keydown", cerrarConEscape);
  }, [abierto]);

  const enlaces: EnlaceMovil[] = [
    { to: "/", texto: "Carta", end: true },
    ...(!esAdmin ? [{ to: "/pedidos", texto: "Pedidos" }] : []),
    { to: "/nosotros", texto: "Nosotros" },
    { to: "/contacto", texto: "Contacto" },
    ...(esAdmin ? [{ to: "/administrador", texto: "Admin ABM" }] : []),
  ];
  const mostrarBarra = !esAdmin && totalUnidades > 0 && pathname !== "/pedidos";

  return (
    <>
      <button
        type="button"
        onClick={() => setAbierto((valor) => !valor)}
        aria-expanded={abierto}
        aria-controls="panel-menu-movil"
        aria-label={abierto ? "Cerrar menú" : "Abrir menú"}
        className="flex h-10 w-10 items-center justify-center rounded-lg text-cream hover:bg-white/5 lg:hidden"
      >
        {abierto ? <X className="h-6 w-6" /> : <IconoMenu className="h-6 w-6" />}
      </button>
      {abierto &&
        createPortal(
          <div className="fixed inset-0 top-16 z-30 bg-black/60 lg:hidden" onClick={cerrar}>
            <nav
              id="panel-menu-movil"
              aria-label="Navegación móvil"
              className="border-b border-cream/10 bg-espresso px-4 py-3 shadow-xl"
              onClick={(evento) => evento.stopPropagation()}
            >
              <ul className="space-y-1">
                {enlaces.map(({ to, texto, end }) => (
                  <li key={to}>
                    <NavLink to={to} end={end} onClick={cerrar} className={claseEnlace}>
                      {texto}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
          </div>,
          document.body
        )}
      {mostrarBarra &&
        createPortal(
          <Link
            to="/pedidos"
            className="fixed inset-x-3 bottom-3 z-30 flex items-center justify-between gap-3 rounded-2xl bg-ember px-4 py-3 text-white shadow-2xl shadow-black/50 lg:hidden"
          >
            <span className="flex items-center gap-2 text-sm font-semibold">
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              {totalUnidades} {totalUnidades === 1 ? "plato" : "platos"}
            </span>
            <span className="flex items-center gap-1 font-bold">
              {formatoMoneda(costoTotal)} <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </span>
          </Link>,
          document.body
        )}
    </>
  );
};

export default MenuMovil;
