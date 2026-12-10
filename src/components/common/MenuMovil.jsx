import { useState } from "react";
import { createPortal } from "react-dom";
import { NavLink } from "react-router-dom";
import { Menu as IconoMenu, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const claseEnlace = ({ isActive }) =>
  `block rounded-lg px-4 py-3 text-base font-medium ${isActive ? "bg-white/5 text-gold" : "text-cream/85 hover:bg-white/5"}`;

const MenuMovil = () => {
  const { esAdmin } = useAuth();
  const [abierto, setAbierto] = useState(false);
  const cerrar = () => setAbierto(false);

  const enlaces = [
    { to: "/", texto: "Carta", end: true },
    !esAdmin && { to: "/pedidos", texto: "Pedidos" },
    { to: "/nosotros", texto: "Nosotros" },
    { to: "/contacto", texto: "Contacto" },
    esAdmin && { to: "/administrador", texto: "Admin ABM" },
  ].filter(Boolean);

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
              onClick={(e) => e.stopPropagation()}
            >
              <ul className="space-y-1">
                {enlaces.map(({ to, texto, end }) => (
                  <li key={to}>
                    <NavLink to={to} end={end} onClick={cerrar} className={claseEnlace}>{texto}</NavLink>
                  </li>
                ))}
              </ul>
            </nav>
          </div>,
          document.body,
        )}
    </>
  );
};

export default MenuMovil;
