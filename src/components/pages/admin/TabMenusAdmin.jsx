import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { Pencil, Plus, Search, Trash2, UtensilsCrossed } from "lucide-react";
import { borrarMenuAPI, cambiarEstadoMenuAPI } from "../../../helpers/queries";
import { FALLBACK_PLATO, formatoMoneda, SWAL_BISTRO } from "../../../helpers/formato";

const normalizar = (texto = "") => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const TabMenusAdmin = ({ menus = [], setMenus }) => {
  const [busqueda, setBusqueda] = useState("");
  const [procesando, setProcesando] = useState(null);
  const filtrados = useMemo(() => {
    const termino = normalizar(busqueda.trim());
    return menus.filter((m) => normalizar(`${m.nombre} ${m.categoria}`).includes(termino));
  }, [menus, busqueda]);

  const reemplazar = (actualizado) => setMenus((previos) => previos.map((m) => (m._id === actualizado._id ? actualizado : m)));

  const alternarEstado = async (menu) => {
    setProcesando(menu._id);
    try {
      const respuesta = await cambiarEstadoMenuAPI(menu._id, menu.estado === "disponible" ? "no_disponible" : "disponible");
      const datos = await respuesta.json();
      if (!respuesta.ok) throw new Error(datos.mensaje);
      reemplazar(datos.menu);
    } catch (error) {
      Swal.fire({ ...SWAL_BISTRO, icon: "error", title: "No se pudo actualizar", text: error.message || "Intentá nuevamente." });
    } finally {
      setProcesando(null);
    }
  };

  const borrar = async (menu) => {
    const { isConfirmed } = await Swal.fire({
      ...SWAL_BISTRO,
      icon: "warning",
      title: `¿Eliminar "${menu.nombre}"?`,
      text: "El plato se borra de la carta y no se puede deshacer.",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });
    if (!isConfirmed) return;
    setProcesando(menu._id);
    try {
      const respuesta = await borrarMenuAPI(menu._id);
      const datos = await respuesta.json();
      if (!respuesta.ok) throw new Error(datos.mensaje);
      setMenus((previos) => previos.filter((m) => m._id !== menu._id));
      Swal.fire({ ...SWAL_BISTRO, icon: "success", title: datos.mensaje, timer: 1600, showConfirmButton: false });
    } catch (error) {
      Swal.fire({ ...SWAL_BISTRO, icon: "error", title: "No se pudo eliminar", text: error.message || "Intentá nuevamente." });
    } finally {
      setProcesando(null);
    }
  };

  return (
    <section aria-labelledby="titulo-menus" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="titulo-menus" className="flex items-center gap-2 font-display text-2xl text-cream">
          <UtensilsCrossed className="h-6 w-6 text-gold" aria-hidden="true" /> Menús
        </h2>
        <Link to="/administrador/menus/crear" className="btn-ember px-4 py-2 text-sm">
          <Plus className="h-4 w-4" aria-hidden="true" /> Nuevo plato
        </Link>
      </div>
      <div className="relative">
        <label htmlFor="buscar-menu-admin" className="sr-only">Buscar plato por nombre o categoría</label>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input id="buscar-menu-admin" type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar por nombre o categoría" className="bistro-input w-full pl-9" />
      </div>
      {filtrados.length === 0 ? (
        <p className="bistro-card p-6 text-center text-muted">{menus.length === 0 ? "Todavía no hay platos en la carta." : "Ningún plato coincide con la búsqueda."}</p>
      ) : (
        <ul className="space-y-3">
          {filtrados.map((menu) => (
            <li key={menu._id} className="bistro-card flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
              <img
                src={menu.imagen || FALLBACK_PLATO}
                alt=""
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = FALLBACK_PLATO;
                }}
                className="h-32 w-full rounded-lg object-cover sm:h-16 sm:w-16"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-cream">{menu.nombre}</p>
                <p className="text-xs text-muted">
                  {menu.categoria} · Pedido {menu.vecesPedido ?? 0} {menu.vecesPedido === 1 ? "vez" : "veces"}
                </p>
              </div>
              <p className="font-bold text-gold">{formatoMoneda(menu.precio)}</p>
              <button
                type="button"
                onClick={() => alternarEstado(menu)}
                disabled={procesando === menu._id}
                aria-pressed={menu.estado === "disponible"}
                aria-label={`Cambiar disponibilidad de ${menu.nombre}`}
                className={`min-w-32 rounded-full px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${menu.estado === "disponible" ? "bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25" : "bg-red-500/15 text-red-300 hover:bg-red-500/25"}`}
              >
                {menu.estado === "disponible" ? "Disponible" : "No disponible"}
              </button>
              <div className="flex gap-2">
                <Link to={`/administrador/menus/editar/${menu._id}`} aria-label={`Editar ${menu.nombre}`} className="btn-outline-warm flex-1 px-3 py-2 sm:flex-none">
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </Link>
                <button type="button" onClick={() => borrar(menu)} disabled={procesando === menu._id} aria-label={`Eliminar ${menu.nombre}`} className="flex flex-1 items-center justify-center rounded-lg border border-red-400/40 px-3 py-2 text-red-300 hover:bg-red-500/10 disabled:opacity-50 sm:flex-none">
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default TabMenusAdmin;
