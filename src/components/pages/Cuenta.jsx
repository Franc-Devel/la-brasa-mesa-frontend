import { useNavigate } from "react-router-dom";
import { LogOut, ShoppingBag, User } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const Cuenta = () => {
  const { usuarioLogueado, logout } = useAuth();
  const navigate = useNavigate();

  const handleCerrarSesion = async () => {
    await logout();
    navigate("/", { replace: true });
  };

  return (
    <section className="mx-auto max-w-2xl space-y-6 px-4 py-6">
      <div className="bistro-card flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-ember/20 text-gold">
            <User className="h-7 w-7" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-white">
              {usuarioLogueado?.nombre}
            </h1>
            <p className="text-sm text-muted">{usuarioLogueado?.email}</p>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded bg-white/10 px-2 py-0.5 font-bold uppercase text-gold">
                {usuarioLogueado?.rol}
              </span>
              <span className="inline-flex items-center gap-1 text-[#d6ccc2]">
                <ShoppingBag className="h-3.5 w-3.5 text-ember" aria-hidden="true" />
                {usuarioLogueado?.cantidadPedidos || 0} pedido(s) realizados
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCerrarSesion}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-rose-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-rose-700"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" /> Cerrar sesión
        </button>
      </div>
    </section>
  );
};

export default Cuenta;
