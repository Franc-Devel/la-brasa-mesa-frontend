import { useCallback, useEffect, useState } from "react";
import Swal from "sweetalert2";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { listarCategoriasAPI, listarMenusAPI } from "../../helpers/queries";
import { usePedido } from "../../context/PedidoContext";
import { SWAL_BISTRO } from "../../helpers/formato";
import type { Categoria, MenuItem } from "../../types";
import HeroRestaurante from "./menu/HeroRestaurante";
import FiltrosCarta, { FILTROS_INICIALES, type EstadoFiltrosCarta } from "./menu/FiltrosCarta";
import CardMenu from "./menu/CardMenu";
import ModalDetalleMenu from "./menu/ModalDetalleMenu";

interface ResultadoMenus {
  menus: MenuItem[];
  cantidadMenus: number;
  totalPaginas: number;
}

const toast = Swal.mixin({
  ...SWAL_BISTRO,
  toast: true,
  position: "bottom-end",
  timer: 1800,
  showConfirmButton: false,
  timerProgressBar: true,
});

const Home = () => {
  const { agregarMenu } = usePedido();
  const [filtros, setFiltros] = useState<EstadoFiltrosCarta>(FILTROS_INICIALES);
  const [pagina, setPagina] = useState(1);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [resultado, setResultado] = useState<ResultadoMenus>({
    menus: [],
    cantidadMenus: 0,
    totalPaginas: 1,
  });
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [detalle, setDetalle] = useState<MenuItem | null>(null);
  const cerrarDetalle = useCallback(() => setDetalle(null), []);

  useEffect(() => {
    listarCategoriasAPI()
      .then((respuesta) => (respuesta.ok ? respuesta.json() : []))
      .then((lista: Categoria[]) => setCategorias(lista))
      .catch(() => setCategorias([]));
  }, []);

  useEffect(() => {
    let vigente = true;
    const espera = setTimeout(async () => {
      try {
        const respuesta = await listarMenusAPI({ ...filtros, pagina });
        if (!respuesta.ok) throw new Error();
        const datos = (await respuesta.json()) as ResultadoMenus;
        if (vigente) {
          setResultado(datos);
          setError("");
        }
      } catch {
        if (vigente) {
          setError("No pudimos cargar la carta. Revisá tu conexión e intentá de nuevo.");
        }
      } finally {
        if (vigente) setCargando(false);
      }
    }, 200);
    return () => {
      vigente = false;
      clearTimeout(espera);
    };
  }, [filtros, pagina]);

  const cambiarFiltros = (nuevos: EstadoFiltrosCarta) => {
    setCargando(true);
    setFiltros(nuevos);
    setPagina(1);
  };

  const agregar = (menu: MenuItem) => {
    const { ok, mensaje } = agregarMenu(menu);
    setDetalle(null);
    toast.fire({
      icon: ok ? "success" : "error",
      title: ok ? `${menu.nombre} agregado a tu pedido` : mensaje,
    });
  };

  const irAPagina = (nuevaPagina: number) => {
    setCargando(true);
    setPagina(nuevaPagina);
    document.getElementById("carta")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <HeroRestaurante />
      <section id="carta" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
          <h2 className="font-display text-3xl font-bold text-cream">Nuestra carta</h2>
          <p className="text-sm text-muted" aria-live="polite">
            {cargando
              ? "Buscando platos..."
              : `${resultado.cantidadMenus} ${resultado.cantidadMenus === 1 ? "plato" : "platos"}`}
          </p>
        </div>
        <FiltrosCarta filtros={filtros} onCambiar={cambiarFiltros} categorias={categorias} />

        {error ? (
          <p role="alert" className="bistro-card mt-6 p-6 text-center text-red-300">
            {error}
          </p>
        ) : cargando && resultado.menus.length === 0 ? (
          <div role="status" className="flex justify-center py-16 text-gold">
            <Loader2 className="h-8 w-8 animate-spin" aria-label="Cargando carta" />
          </div>
        ) : resultado.menus.length === 0 ? (
          <p className="bistro-card mt-6 p-6 text-center text-muted">
            No encontramos platos con esos filtros. Probá restablecerlos.
          </p>
        ) : (
          <div className={`mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 ${cargando ? "opacity-60" : ""}`}>
            {resultado.menus.map((menu) => (
              <CardMenu key={menu._id} menu={menu} onAgregar={agregar} onDetalle={setDetalle} />
            ))}
          </div>
        )}

        {resultado.totalPaginas > 1 && (
          <nav aria-label="Paginación de la carta" className="mt-8 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => irAPagina(pagina - 1)}
              disabled={pagina <= 1 || cargando}
              className="btn-outline-warm px-3 py-2 text-sm disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Anterior
            </button>
            <span className="text-sm text-muted">
              Página {pagina} de {resultado.totalPaginas}
            </span>
            <button
              type="button"
              onClick={() => irAPagina(pagina + 1)}
              disabled={pagina >= resultado.totalPaginas || cargando}
              className="btn-outline-warm px-3 py-2 text-sm disabled:opacity-40"
            >
              Siguiente <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </nav>
        )}
      </section>
      <ModalDetalleMenu menu={detalle} onCerrar={cerrarDetalle} onAgregar={agregar} />
    </>
  );
};

export default Home;
