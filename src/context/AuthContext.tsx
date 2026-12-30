import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import { ROLES } from "../constants";
import {
  loginUsuarioAPI,
  logoutUsuarioAPI,
  obtenerSesionAPI,
  type DatosLogin,
} from "../helpers/usuariosApi";
import type { Usuario } from "../types";

export interface ResultadoLogin {
  ok: boolean;
  status: number;
  usuario?: Usuario;
  mensaje?: string;
}

export interface ValorAuthContext {
  usuarioLogueado: Usuario | null;
  setUsuarioLogueado: Dispatch<SetStateAction<Usuario | null>>;
  cargandoSesion: boolean;
  esAdmin: boolean;
  estaAutenticado: boolean;
  login: (credenciales: DatosLogin) => Promise<ResultadoLogin>;
  logout: () => Promise<void>;
  hidratarSesion: () => Promise<void>;
}

const AuthContext = createContext<ValorAuthContext | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [usuarioLogueado, setUsuarioLogueado] = useState<Usuario | null>(null);
  const [cargandoSesion, setCargandoSesion] = useState<boolean>(true);

  const hidratarSesion = useCallback(async () => {
    try {
      const respuesta = await obtenerSesionAPI();
      const sesion = respuesta.ok
        ? ((await respuesta.json()) as { usuario?: Usuario | null })
        : null;
      setUsuarioLogueado(sesion?.usuario ?? null);
    } catch {
      setUsuarioLogueado(null);
    } finally {
      setCargandoSesion(false);
    }
  }, []);

  useEffect(() => {
    const inicio = setTimeout(() => {
      void hidratarSesion();
    }, 0);
    return () => clearTimeout(inicio);
  }, [hidratarSesion]);

  const login = useCallback(
    async (credenciales: DatosLogin): Promise<ResultadoLogin> => {
      const respuesta = await loginUsuarioAPI(credenciales);
      const data = (await respuesta.json().catch(() => ({}))) as {
        usuario?: Usuario;
        mensaje?: string;
      };
      if (respuesta.ok && data.usuario) {
        setUsuarioLogueado(data.usuario);
        return { ok: true, status: respuesta.status, usuario: data.usuario };
      }
      return {
        ok: false,
        status: respuesta.status,
        mensaje: data.mensaje || "Credenciales inválidas",
      };
    },
    []
  );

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
        esAdmin: usuarioLogueado?.rol === ROLES.ADMIN,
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
export const useAuth = (): ValorAuthContext => {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return contexto;
};
