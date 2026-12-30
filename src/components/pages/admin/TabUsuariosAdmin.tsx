import { useCallback, useMemo, useState, type Dispatch, type SetStateAction } from "react";
import Swal from "sweetalert2";
import { Search, ShieldCheck, UserCheck, UserPlus, Users, UserX } from "lucide-react";
import { ESTADOS_USUARIO, ROLES } from "../../../constants";
import { useAuth } from "../../../context/AuthContext";
import { cambiarEstadoUsuarioAPI } from "../../../helpers/queries";
import { nombreCompletoUsuario, SWAL_BISTRO } from "../../../helpers/formato";
import type { Usuario } from "../../../types";
import ModalAltaUsuario from "./ModalAltaUsuario";

const normalizar = (texto = ""): string =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

interface TabUsuariosAdminProps {
  usuarios?: Usuario[];
  setUsuarios: Dispatch<SetStateAction<Usuario[]>>;
}

const TabUsuariosAdmin = ({ usuarios = [], setUsuarios }: TabUsuariosAdminProps) => {
  const { usuarioLogueado } = useAuth();
  const [busqueda, setBusqueda] = useState("");
  const [procesando, setProcesando] = useState<string | null>(null);
  const [modalAbierto, setModalAbierto] = useState(false);
  const cerrarModal = useCallback(() => setModalAbierto(false), []);

  const usuariosFiltrados = useMemo(() => {
    const termino = normalizar(busqueda.trim());
    if (!termino) return usuarios;
    return usuarios.filter((usuarioItem) =>
      normalizar(
        `${usuarioItem.nombre} ${usuarioItem.apellido ?? ""} ${usuarioItem.email}`
      ).includes(termino)
    );
  }, [usuarios, busqueda]);

  const alternarEstado = async (usuario: Usuario) => {
    const inactivar = usuario.estado === ESTADOS_USUARIO.ACTIVO;
    const nombreCompleto = nombreCompletoUsuario(usuario);
    const { isConfirmed } = await Swal.fire({
      ...SWAL_BISTRO,
      icon: "warning",
      title: `¿${inactivar ? "Inactivar" : "Reactivar"} a ${nombreCompleto}?`,
      text: inactivar
        ? "No va a poder ingresar hasta que lo reactives."
        : "Va a poder volver a ingresar a su cuenta.",
      showCancelButton: true,
      confirmButtonText: inactivar ? "Sí, inactivar" : "Sí, reactivar",
      cancelButtonText: "Cancelar",
    });
    if (!isConfirmed) return;
    setProcesando(usuario._id);
    try {
      const nuevoEstado = inactivar
        ? ESTADOS_USUARIO.INACTIVO
        : ESTADOS_USUARIO.ACTIVO;
      const respuesta = await cambiarEstadoUsuarioAPI(usuario._id, nuevoEstado);
      const datos = (await respuesta.json()) as { mensaje?: string; usuario: Usuario };
      if (!respuesta.ok) throw new Error(datos.mensaje);
      setUsuarios((previos) =>
        previos.map((usuarioItem) =>
          usuarioItem._id === usuario._id
            ? { ...usuarioItem, ...datos.usuario }
            : usuarioItem
        )
      );
      Swal.fire({
        ...SWAL_BISTRO,
        icon: "success",
        title: datos.mensaje,
        timer: 1600,
        showConfirmButton: false,
      });
    } catch (error) {
      const mensaje = error instanceof Error ? error.message : "Intentá nuevamente.";
      Swal.fire({
        ...SWAL_BISTRO,
        icon: "error",
        title: "No se pudo actualizar",
        text: mensaje,
      });
    } finally {
      setProcesando(null);
    }
  };

  return (
    <section aria-labelledby="titulo-usuarios" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="titulo-usuarios" className="flex items-center gap-2 font-display text-2xl text-cream">
          <Users className="h-6 w-6 text-gold" aria-hidden="true" /> Usuarios
        </h2>
        <button
          type="button"
          onClick={() => setModalAbierto(true)}
          className="btn-ember px-4 py-2 text-sm"
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" /> Nuevo usuario
        </button>
      </div>
      <div className="relative">
        <label htmlFor="buscar-usuario-admin" className="sr-only">
          Filtrar usuarios por nombre, apellido o correo
        </label>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input
          id="buscar-usuario-admin"
          type="search"
          value={busqueda}
          onChange={(evento) => setBusqueda(evento.target.value)}
          placeholder="Filtrar por nombre, apellido o correo"
          className="bistro-input w-full pl-9"
        />
      </div>
      {usuariosFiltrados.length === 0 ? (
        <p className="bistro-card p-6 text-center text-muted">
          Ningún usuario coincide con el filtro.
        </p>
      ) : (
        <ul className="space-y-3">
          {usuariosFiltrados.map((usuario) => {
            const activo = usuario.estado === ESTADOS_USUARIO.ACTIVO;
            const protegido =
              usuario.rol === ROLES.ADMIN || usuario._id === usuarioLogueado?._id;
            const nombreCompleto = nombreCompletoUsuario(usuario);
            return (
              <li
                key={usuario._id}
                className="bistro-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <p className="break-words [overflow-wrap:anywhere] font-semibold text-cream">
                    {nombreCompleto}
                  </p>
                  <p className="break-all text-xs text-muted">{usuario.email}</p>
                  <p className="mt-1 text-xs text-muted">
                    {usuario.rol === ROLES.ADMIN
                      ? "Administrador"
                      : `Cliente · ${usuario.cantidadPedidos ?? 0} pedidos`}
                  </p>
                </div>
                <span
                  className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                    activo
                      ? "bg-emerald-500/15 text-emerald-300"
                      : "bg-red-500/15 text-red-300"
                  }`}
                >
                  {activo ? "Activo" : "Inactivo"}
                </span>
                {protegido ? (
                  <span className="flex items-center justify-center gap-2 px-3 py-2 text-sm text-gold sm:min-w-36">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" /> Protegido
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => alternarEstado(usuario)}
                    disabled={procesando === usuario._id}
                    aria-label={`${activo ? "Inactivar" : "Reactivar"} a ${nombreCompleto}`}
                    className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm transition disabled:opacity-50 sm:min-w-36 ${
                      activo
                        ? "border-red-400/40 text-red-300 hover:bg-red-500/10"
                        : "border-emerald-400/40 text-emerald-300 hover:bg-emerald-500/10"
                    }`}
                  >
                    {activo ? (
                      <UserX className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <UserCheck className="h-4 w-4" aria-hidden="true" />
                    )}
                    {activo ? "Inactivar" : "Reactivar"}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {modalAbierto && (
        <ModalAltaUsuario
          onCerrar={cerrarModal}
          onCreado={(nuevo) => {
            setUsuarios((previos) => [nuevo, ...previos]);
            cerrarModal();
          }}
        />
      )}
    </section>
  );
};

export default TabUsuariosAdmin;
