import { useCallback, useState } from "react";
import Swal from "sweetalert2";
import { ShieldCheck, UserCheck, UserPlus, Users, UserX } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import { cambiarEstadoUsuarioAPI } from "../../../helpers/queries";
import { SWAL_BISTRO } from "../../../helpers/formato";
import ModalAltaUsuario from "./ModalAltaUsuario";

const TabUsuariosAdmin = ({ usuarios = [], setUsuarios }) => {
  const { usuarioLogueado } = useAuth();
  const [procesando, setProcesando] = useState(null);
  const [modalAbierto, setModalAbierto] = useState(false);
  const cerrarModal = useCallback(() => setModalAbierto(false), []);

  const alternarEstado = async (usuario) => {
    const inactivar = usuario.estado === "activo";
    const { isConfirmed } = await Swal.fire({
      ...SWAL_BISTRO,
      icon: "warning",
      title: `¿${inactivar ? "Inactivar" : "Reactivar"} a ${usuario.nombre}?`,
      text: inactivar ? "No va a poder ingresar hasta que lo reactives." : "Va a poder volver a ingresar a su cuenta.",
      showCancelButton: true,
      confirmButtonText: inactivar ? "Sí, inactivar" : "Sí, reactivar",
      cancelButtonText: "Cancelar",
    });
    if (!isConfirmed) return;
    setProcesando(usuario._id);
    try {
      const respuesta = await cambiarEstadoUsuarioAPI(usuario._id, inactivar ? "inactivo" : "activo");
      const datos = await respuesta.json();
      if (!respuesta.ok) throw new Error(datos.mensaje);
      setUsuarios((previos) => previos.map((u) => (u._id === usuario._id ? { ...u, ...datos.usuario } : u)));
      Swal.fire({ ...SWAL_BISTRO, icon: "success", title: datos.mensaje, timer: 1600, showConfirmButton: false });
    } catch (error) {
      Swal.fire({ ...SWAL_BISTRO, icon: "error", title: "No se pudo actualizar", text: error.message || "Intentá nuevamente." });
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
        <button type="button" onClick={() => setModalAbierto(true)} className="btn-ember px-4 py-2 text-sm">
          <UserPlus className="h-4 w-4" aria-hidden="true" /> Nuevo usuario
        </button>
      </div>
      <ul className="space-y-3">
        {usuarios.map((usuario) => {
          const activo = usuario.estado === "activo";
          const protegido = usuario.rol === "admin" || usuario._id === usuarioLogueado?._id;
          return (
            <li key={usuario._id} className="bistro-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <p className="break-words font-semibold text-cream">{usuario.nombre}</p>
                <p className="break-all text-xs text-muted">{usuario.email}</p>
                <p className="mt-1 text-xs text-muted">
                  {usuario.rol === "admin" ? "Administrador" : `Cliente · ${usuario.cantidadPedidos ?? 0} pedidos`}
                </p>
              </div>
              <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${activo ? "bg-emerald-500/15 text-emerald-300" : "bg-red-500/15 text-red-300"}`}>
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
                  aria-label={`${activo ? "Inactivar" : "Reactivar"} a ${usuario.nombre}`}
                  className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm transition disabled:opacity-50 sm:min-w-36 ${activo ? "border-red-400/40 text-red-300 hover:bg-red-500/10" : "border-emerald-400/40 text-emerald-300 hover:bg-emerald-500/10"}`}
                >
                  {activo ? <UserX className="h-4 w-4" aria-hidden="true" /> : <UserCheck className="h-4 w-4" aria-hidden="true" />}
                  {activo ? "Inactivar" : "Reactivar"}
                </button>
              )}
            </li>
          );
        })}
      </ul>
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
