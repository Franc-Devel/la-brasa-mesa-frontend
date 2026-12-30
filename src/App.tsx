import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Loader2 } from "lucide-react";
import ScrollToTop from "./components/common/ScrollToTop";
import Footer from "./components/common/Footer";
import Menu from "./components/common/Menu";
import ProtectorAdmin from "./components/routes/ProtectorAdmin";
import ProtectorAutenticado from "./components/routes/ProtectorAutenticado";
import Login from "./components/pages/Login";
import Registro from "./components/pages/Registro";
import VerificarCuenta from "./components/pages/VerificarCuenta";
import Cuenta from "./components/pages/Cuenta";
import Contacto from "./components/pages/Contacto";
import Home from "./components/pages/Home";
import Administrador from "./components/pages/Administrador";
import Nosotros from "./components/pages/Nosotros";
import Pedidos from "./components/pages/Pedidos";
import PagoPedido from "./components/pages/PagoPedido";
import PagoResultado from "./components/pages/PagoResultado";
import Error404 from "./components/pages/Error404";
import FormularioMenu from "./components/pages/admin/FormularioMenu";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { PedidoProvider } from "./context/PedidoContext";

const Rutas = () => {
  const { cargandoSesion } = useAuth();
  if (cargandoSesion)
    return (
      <div
        role="status"
        aria-label="Verificando sesión"
        className="flex min-h-screen items-center justify-center text-gold"
      >
        <Loader2 className="h-10 w-10 animate-spin" />
      </div>
    );
  return (
    <>
      <Menu />
      <main className="min-h-screen">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/verificar" element={<VerificarCuenta />} />
          <Route path="/pedidos" element={<Pedidos />} />
          <Route path="/nosotros" element={<Nosotros />} />
          <Route path="/contacto" element={<Contacto />} />
          <Route path="/404" element={<Error404 />} />
          <Route element={<ProtectorAutenticado />}>
            <Route path="/cuenta" element={<Cuenta />} />
          </Route>
          <Route element={<ProtectorAutenticado soloCliente />}>
            <Route path="/pago/:id" element={<PagoPedido />} />
            <Route path="/pago/resultado/:estado" element={<PagoResultado />} />
          </Route>
          <Route path="/administrador" element={<ProtectorAdmin />}>
            <Route index element={<Administrador />} />
            <Route path="menus/crear" element={<FormularioMenu key="crear" />} />
            <Route path="menus/editar/:id" element={<FormularioMenu key="editar" />} />
          </Route>
          <Route path="/admin" element={<Navigate to="/administrador" replace />} />
          <Route path="*" element={<Error404 />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
};

const App = () => (
  <BrowserRouter>
    <ScrollToTop />
    <AuthProvider>
      <PedidoProvider>
        <Rutas />
      </PedidoProvider>
    </AuthProvider>
  </BrowserRouter>
);

export default App;
