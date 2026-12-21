import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { loginUsuarioAPI, logoutUsuarioAPI, obtenerSesionAPI } from "../helpers/usuariosApi";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [usuarioLogueado, setUsuarioLogueado] = useState(null);
  const [cargandoSesion, setCargandoSesion] = useState(true);

  const hidratarSesion = useCallback(async () => {
    try {
      const res = await obtenerSesionAPI();
      const sesion = res.ok ? await res.json() : null;
      setUsuarioLogueado(sesion?.usuario ?? null);
    } catch {
      setUsuarioLogueado(null);
    } finally {
      setCargandoSesion(false);
    }
  }, []);

  useEffect(() => {
    const inicio = setTimeout(hidratarSesion, 0);
    return () => clearTimeout(inicio);
  }, [hidratarSesion]);

  const login = useCallback(async (credenciales) => {
    const res = await loginUsuarioAPI(credenciales);
    const data = await res.json().catch(() => ({}));
    if (res.status === 200 && data.usuario) {
      setUsuarioLogueado(data.usuario);
      return { ok: true, status: 200, usuario: data.usuario };
    }
    return { ok: false, status: res.status, mensaje: data.mensaje || "Credenciales inválidas" };
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutUsuarioAPI();
    } finally {
      setUsuarioLogueado(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        usuarioLogueado,
        setUsuarioLogueado,
        cargandoSesion,
        esAdmin: usuarioLogueado?.rol === "admin",
        estaAutenticado: Boolean(usuarioLogueado),
        login,
        logout,
        hidratarSesion,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return ctx;
};
