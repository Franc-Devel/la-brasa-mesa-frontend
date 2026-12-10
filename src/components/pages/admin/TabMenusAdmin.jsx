import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Table, Button, Form, Image, Alert, Spinner, Badge } from "react-bootstrap";
import Swal from "sweetalert2";

const API = import.meta.env.VITE_API_URL;

const normalizar = (texto = "") =>
  texto
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const obtenerId = (menu) => menu._id ?? menu.id;

const formatearPrecio = (precio) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(Number(precio) || 0);

const TabMenusAdmin = () => {
  const [menus, setMenus] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [procesando, setProcesando] = useState(null);

  useEffect(() => {
    const cargar = async () => {
      try {
        const res = await fetch(`${API}/api/menus`);
        if (!res.ok) throw new Error("No se pudo obtener la carta.");
        const data = await res.json();
        setMenus(Array.isArray(data) ? data : data.menus || []);
      } catch (err) {
        setError(err.message || "Error al cargar los menús.");
      } finally {
        setCargando(false);
      }
    };
    cargar();
  }, []);

  const menusFiltrados = useMemo(() => {
    const termino = normalizar(busqueda.trim());
    if (!termino) return menus;
    return menus.filter(
      (m) =>
        normalizar(m.nombre).includes(termino) ||
        normalizar(m.categoria).includes(termino)
    );
  }, [menus, busqueda]);

  const cambiarDisponibilidad = async (menu) => {
    const id = obtenerId(menu);
    const nuevoEstado = !menu.disponible;
    setProcesando(id);
    try {
      const res = await fetch(`${API}/api/menus/${id}/estado`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ disponible: nuevoEstado }),
      });
      if (!res.ok) throw new Error("No se pudo cambiar la disponibilidad.");
      setMenus((prev) =>
        prev.map((m) => (obtenerId(m) === id ? { ...m, disponible: nuevoEstado } : m))
      );
    } catch (err) {
      Swal.fire({ icon: "error", title: "Error", text: err.message });
    } finally {
      setProcesando(null);
    }
  };

  const eliminarMenu = async (menu) => {
    const confirmacion = await Swal.fire({
      title: `¿Eliminar "${menu.nombre}"?`,
      text: "Esta acción no se puede deshacer.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc3545",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });
    if (!confirmacion.isConfirmed) return;

    const id = obtenerId(menu);
    setProcesando(id);
    try {
      const res = await fetch(`${API}/api/menus/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("No se pudo eliminar el plato.");
      setMenus((prev) => prev.filter((m) => obtenerId(m) !== id));
      Swal.fire({
        icon: "success",
        title: "Plato eliminado",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Error", text: err.message });
    } finally {
      setProcesando(null);
    }
  };

  if (cargando) {
    return (
      <div className="text-center my-5">
        <Spinner animation="border" variant="danger" />
      </div>
    );
  }

  return (
    <section className="my-3">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h3 className="m-0">Menús</h3>
        <Link to="/administrador/menus/crear" className="btn btn-danger">
          Nuevo plato
        </Link>
      </div>

      <Form.Control
        type="search"
        className="mb-3"
        placeholder="Buscar por nombre o categoría..."
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        aria-label="Buscar platos"
      />

      {error && <Alert variant="danger">{error}</Alert>}

      {!error && menusFiltrados.length === 0 ? (
        <Alert variant="secondary">No se encontraron platos.</Alert>
      ) : (
        <Table responsive hover align="middle" className="align-middle">
          <thead>
            <tr>
              <th>Foto</th>
              <th>Nombre</th>
              <th className="text-center">Veces pedido</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Disponibilidad</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {menusFiltrados.map((menu) => {
              const id = obtenerId(menu);
              const ocupado = procesando === id;
              return (
                <tr key={id}>
                  <td>
                    <Image
                      src={menu.imagen}
                      alt={menu.nombre}
                      rounded
                      style={{ width: 64, height: 64, objectFit: "cover" }}
                    />
                  </td>
                  <td>{menu.nombre}</td>
                  <td className="text-center">
                    <Badge bg="secondary">{menu.vecesPedido ?? 0}</Badge>
                  </td>
                  <td>{menu.categoria}</td>
                  <td>{formatearPrecio(menu.precio)}</td>
                  <td>
                    <Button
                      size="sm"
                      variant={menu.disponible ? "success" : "outline-secondary"}
                      disabled={ocupado}
                      onClick={() => cambiarDisponibilidad(menu)}
                    >
                      {menu.disponible ? "Disponible" : "No disponible"}
                    </Button>
                  </td>
                  <td>
                    <div className="d-flex gap-2">
                      <Link
                        to={`/administrador/menus/editar/${id}`}
                        className="btn btn-sm btn-warning"
                      >
                        Editar
                      </Link>
                      <Button
                        size="sm"
                        variant="danger"
                        disabled={ocupado}
                        onClick={() => eliminarMenu(menu)}
                      >
                        Eliminar
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      )}
    </section>
  );
};

export default TabMenusAdmin;