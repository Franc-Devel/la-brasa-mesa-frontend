import { Link, NavLink, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { Flame, LogIn, LogOut, ShoppingBag, UserRound } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { usePedido } from "../../context/PedidoContext";
import { nombreCompletoUsuario, SWAL_BISTRO } from "../../helpers/formato";
import MenuMovil from "./MenuMovil";

const claseEnlace = ({ isActive }: { isActive: boolean }) =>
  `relative rounded-lg px-3 py-2 text-sm font-medium transition-colors ${isActive ? "text-gold" : "text-cream/80 hover:text-cream"}`;

const Menu = () => {
  const { usuarioLogueado, estaAutenticado, esAdmin, logout } = useAuth();
  const { mesa, totalUnidades } = usePedido();
  const navigate = useNavigate();

  const salir = async () => {
    const { isConfirmed } = await Swal.fire({
      icon: "question",
      title: "¿Cerrar sesión?",
      text: "Vas a salir de tu cuenta en La Brasa & Mesa.",
      showCancelButton: true,
      confirmButtonText: "Sí, salir",
      cancelButtonText: "Cancelar",
      ...SWAL_BISTRO,
    });
    if (!isConfirmed) return;
    await logout();
    navigate("/", { replace: true });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-cream/10 bg-espresso/95 backdrop-blur">
      <nav aria-label="Navegación principal" className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link to="/" className="flex shrink-0 items-center gap-2 whitespace-nowrap font-display text-base font-bold text-cream sm:text-lg">
          <Flame className="h-6 w-6 text-ember" aria-hidden="true" /> La Brasa &amp; Mesa
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          <li><NavLink to="/" end className={claseEnlace}>Carta</NavLink></li>
          {!esAdmin && (
            <li>
              <NavLink to="/pedidos" className={claseEnlace}>
                <ShoppingBag className="mr-1 inline h-4 w-4" aria-hidden="true" />Pedidos
                {totalUnidades > 0 && (
                  <span className="ml-1.5 rounded-full bg-ember px-1.5 py-0.5 text-xs font-bold text-white" aria-label={`${totalUnidades} platos en tu pedido`}>
                    {totalUnidades}
                  </span>
                )}
              </NavLink>
            </li>
          )}
          <li><NavLink to="/nosotros" className={claseEnlace}>Nosotros</NavLink></li>
          <li><NavLink to="/contacto" className={claseEnlace}>Contacto</NavLink></li>
          {esAdmin && <li><NavLink to="/administrador" className={claseEnlace}>Admin ABM</NavLink></li>}
        </ul>

        <div className="flex items-center gap-2">
          {!esAdmin && mesa && (
            <span className="hidden rounded-full border border-gold/40 px-3 py-1 text-xs font-semibold text-gold sm:inline">Mesa #{mesa}</span>
          )}
          {estaAutenticado ? (
            <>
              <Link to="/cuenta" className="flex items-center gap-1.5 rounded-lg px-2 py-2 text-sm text-cream/80 hover:text-cream" title="Mi cuenta">
                <UserRound className="h-5 w-5" aria-hidden="true" />
                <span className="hidden max-w-32 truncate md:inline">
                  {nombreCompletoUsuario(usuarioLogueado)}
                </span>
                <span className="sr-only md:hidden">Mi cuenta</span>
              </Link>
              <button type="button" onClick={salir} className="btn-outline-warm px-3 py-2 text-sm">
                <LogOut className="h-4 w-4" aria-hidden="true" /> Salir
              </button>
            </>
          ) : (
            <Link to="/login" className="btn-ember px-3 py-2 text-sm">
              <LogIn className="h-4 w-4" aria-hidden="true" /> Ingresar
            </Link>
          )}
          <MenuMovil />
        </div>
      </nav>
    </header>
  );
};

export default Menu;
