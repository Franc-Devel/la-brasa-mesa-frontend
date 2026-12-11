import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { ClipboardList, Loader2, RotateCcw, Tags, UtensilsCrossed, Users } from "lucide-react";
import { listarCategoriasAPI, listarMenusAPI, listarPedidosAdminAPI, listarUsuariosAdminAPI, restaurarCartaAPI } from "../../helpers/queries";
import { SWAL_BISTRO } from "../../helpers/formato";
import EstadisticasAdmin from "./admin/EstadisticasAdmin";
import TabCategoriasAdmin from "./admin/TabCategoriasAdmin";
import TabMenusAdmin from "./admin/TabMenusAdmin";
import TabPedidosAdmin from "./admin/TabPedidosAdmin";

const PESTANAS = [
  { id: "pedidos", texto: "Pedidos", icono: ClipboardList },
  { id: "menus", texto: "Menús", icono: UtensilsCrossed },
  { id: "categorias", texto: "Categorías", icono: Tags },
  { id: "usuarios", texto: "Usuarios", icono: Users },
];

const leer = async (peticion) => {
  const respuesta = await peticion;
  if (!respuesta.ok) throw new Error();
  return respuesta.json();
};

const Administrador = () => {
  const [pestana, setPestana] = useState("pedidos");
  const [pedidos, setPedidos] = useState([]);
  const [menus, setMenus] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [restaurando, setRestaurando] = useState(false);

  useEffect(() => {
    Promise.all([
      leer(listarPedidosAdminAPI()),
      leer(listarMenusAPI({ limite: 100 })),
      leer(listarCategoriasAPI(true)),
      leer(listarUsuariosAdminAPI()),
    ])
      .then(([datosPedidos, datosMenus, datosCategorias, datosUsuarios]) => {
        setPedidos(datosPedidos.pedidos);
        setMenus(datosMenus.menus);
        setCategorias(datosCategorias);
        setUsuarios(datosUsuarios);
      })
      .catch(() => setError("No pudimos cargar el panel. Ingresá con una cuenta de administrador real e intentá de nuevo."))
      .finally(() => setCargando(false));
  }, []);

  const restaurarCarta = async () => {
    const { isConfirmed } = await Swal.fire({
      ...SWAL_BISTRO,
      icon: "question",
      title: "¿Restaurar la carta?",
      text: "Se vuelven a agregar los platos y categorías iniciales que falten. No se borra nada.",
      showCancelButton: true,
      confirmButtonText: "Sí, restaurar",
      cancelButtonText: "Cancelar",
    });
    if (!isConfirmed) return;
    setRestaurando(true);
    try {
      const { mensaje } = await leer(restaurarCartaAPI());
      const [datosMenus, datosCategorias] = await Promise.all([leer(listarMenusAPI({ limite: 100 })), leer(listarCategoriasAPI(true))]);
      setMenus(datosMenus.menus);
      setCategorias(datosCategorias);
      Swal.fire({ ...SWAL_BISTRO, icon: "success", title: mensaje });
    } catch {
      Swal.fire({ ...SWAL_BISTRO, icon: "error", title: "No se pudo restaurar la carta", text: "Intentá nuevamente." });
    } finally {
      setRestaurando(false);
    }
  };

  return (
    <section className="mx-auto max-w-6xl space-y-8 px-4 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-bold text-cream sm:text-4xl">Panel de administración</h1>
        {!cargando && !error && (
          <button type="button" onClick={restaurarCarta} disabled={restaurando} className="btn-outline-warm px-4 py-2 text-sm disabled:opacity-50">
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> {restaurando ? "Restaurando..." : "Restaurar carta"}
          </button>
        )}
      </div>
      {cargando ? (
        <div role="status" className="flex justify-center py-16 text-gold"><Loader2 className="h-8 w-8 animate-spin" aria-label="Cargando panel" /></div>
      ) : error ? (
        <p role="alert" className="bistro-card p-6 text-center text-red-300">{error}</p>
      ) : (
        <>
          <EstadisticasAdmin pedidos={pedidos} menus={menus} usuarios={usuarios} />
          <div role="tablist" aria-label="Secciones del panel" className="flex gap-2 overflow-x-auto border-b border-white/10">
            {PESTANAS.map(({ id, texto, icono: Icono }) => (
              <button
                key={id}
                type="button"
                role="tab"
                id={`tab-${id}`}
                aria-selected={pestana === id}
                aria-controls="panel-admin"
                onClick={() => setPestana(id)}
                className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${pestana === id ? "border-ember text-cream" : "border-transparent text-muted hover:text-cream"}`}
              >
                <Icono className="h-4 w-4" aria-hidden="true" /> {texto}
              </button>
            ))}
          </div>
          <div role="tabpanel" id="panel-admin" aria-labelledby={`tab-${pestana}`}>
            {pestana === "pedidos" && <TabPedidosAdmin pedidos={pedidos} setPedidos={setPedidos} />}
            {pestana === "menus" && <TabMenusAdmin menus={menus} setMenus={setMenus} />}
            {pestana === "categorias" && <TabCategoriasAdmin categorias={categorias} setCategorias={setCategorias} />}
            {pestana === "usuarios" && (
              <section aria-labelledby="titulo-usuarios" className="space-y-4">
                <h2 id="titulo-usuarios" className="text-xl font-bold text-cream">Usuarios registrados</h2>
                {usuarios.length === 0 ? (
                  <p className="bistro-card p-6 text-center text-muted">Todavía no hay usuarios registrados.</p>
                ) : (
                  <div className="bistro-card overflow-x-auto">
                    <table aria-labelledby="titulo-usuarios" className="w-full text-left text-sm">
                      <thead className="border-b border-white/10 text-muted">
                        <tr>
                          <th scope="col" className="px-4 py-3">Nombre</th>
                          <th scope="col" className="px-4 py-3">Email</th>
                          <th scope="col" className="px-4 py-3">Rol</th>
                          <th scope="col" className="px-4 py-3">Estado</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10 text-cream">
                        {usuarios.map((usuario) => (
                          <tr key={usuario._id}>
                            <th scope="row" className="px-4 py-3 font-medium">{usuario.nombre}</th>
                            <td className="px-4 py-3">{usuario.email}</td>
                            <td className="px-4 py-3 capitalize">{usuario.rol}</td>
                            <td className="px-4 py-3 capitalize">{usuario.estado}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}
          </div>
        </>
      )}
    </section>
  );
};

export default Administrador;
