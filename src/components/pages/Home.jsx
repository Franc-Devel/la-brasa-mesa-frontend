import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { listarCategoriasAPI, listarMenusAPI } from "../../helpers/queries";
import { usePedido } from "../../context/PedidoContext";
import HeroRestaurante from "./menu/HeroRestaurante";
import FiltrosCarta, { FILTROS_INICIALES } from "./menu/FiltrosCarta";
import CardMenu from "./menu/CardMenu";

const Home = () => {
  const { agregarMenu } = usePedido();
  const [filtros, setFiltros] = useState(FILTROS_INICIALES);
  const [categorias, setCategorias] = useState([]);
  const [resultado, setResultado] = useState({ menus: [], cantidadMenus: 0 });
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    listarCategoriasAPI()
      .then((r) => (r.ok ? r.json() : []))
      .then(setCategorias)
      .catch(() => setCategorias([]));
  }, []);

  useEffect(() => {
    let vigente = true;
    const espera = setTimeout(async () => {
      try {
        const respuesta = await listarMenusAPI(filtros);
        if (!respuesta.ok) throw new Error();
        const datos = await respuesta.json();
        if (vigente) {
          setResultado(datos);
          setError("");
        }
      } catch {
        if (vigente) setError("No pudimos cargar la carta. Revisá tu conexión e intentá de nuevo.");
      } finally {
        if (vigente) setCargando(false);
      }
    }, 200);
    return () => {
      vigente = false;
      clearTimeout(espera);
    };
  }, [filtros]);

  const cambiarFiltros = (nuevos) => {
    setCargando(true);
    setFiltros(nuevos);
  };

  return (
    <>
      <HeroRestaurante />
      <section id="carta" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
          <h2 className="font-display text-3xl font-bold text-cream">Nuestra carta</h2>
          <p className="text-sm text-muted" aria-live="polite">
            {cargando ? "Buscando platos..." : `${resultado.cantidadMenus} ${resultado.cantidadMenus === 1 ? "plato" : "platos"}`}
          </p>
        </div>
        <FiltrosCarta filtros={filtros} onCambiar={cambiarFiltros} categorias={categorias} />

        {error ? (
          <p role="alert" className="bistro-card mt-6 p-6 text-center text-red-300">{error}</p>
        ) : cargando && resultado.menus.length === 0 ? (
          <div role="status" className="flex justify-center py-16 text-gold"><Loader2 className="h-8 w-8 animate-spin" aria-label="Cargando carta" /></div>
        ) : resultado.menus.length === 0 ? (
          <p className="bistro-card mt-6 p-6 text-center text-muted">No encontramos platos con esos filtros. Probá restablecerlos.</p>
        ) : (
          <div className={`mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 ${cargando ? "opacity-60" : ""}`}>
            {resultado.menus.map((menu) => <CardMenu key={menu._id} menu={menu} onAgregar={agregarMenu} />)}
          </div>
        )}
      </section>
    </>
  );
};

export default Home;
