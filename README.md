# La Brasa & Mesa — Frontend

Sitio web del restaurante La Brasa & Mesa. Los clientes ven la carta, arman su pedido desde la mesa y siguen su estado. El administrador gestiona platos, categorías, pedidos y usuarios.

Proyecto final de RollingCode School — **Grupo 2**.

## Equipo

| Integrante | Rol |
|---|---|
| Francisco Delgado | Tech Lead y desarrollador |
| Agustín Penza | Scrum Master y desarrollador |

## Tecnologías

React 19, Vite, Tailwind CSS 4, React Router, React Hook Form, SweetAlert2 y Lucide React.

## Instalación

Requiere [Node.js](https://nodejs.org), [pnpm](https://pnpm.io) y el [backend](https://github.com/Franc-Devel/la-brasa-mesa-backend) en ejecución.

```bash
git clone https://github.com/Franc-Devel/la-brasa-mesa-frontend.git
cd la-brasa-mesa-frontend
pnpm install
cp .env.example .env
pnpm dev
```

El sitio queda en `http://localhost:5173`.

## Variables de entorno

| Variable | Descripción | Valor local |
|---|---|---|
| `VITE_API_URL` | URL de la API, terminada en `/api` | `http://localhost:3001/api` |

## Scripts

| Comando | Qué hace |
|---|---|
| `pnpm dev` | Inicia el servidor de desarrollo |
| `pnpm build` | Genera la versión de producción en `dist` |
| `pnpm preview` | Muestra localmente la versión de producción |
| `pnpm lint` | Revisa el código con ESLint |

## Rutas

| Ruta | Acceso |
|---|---|
| `/`, `/nosotros`, `/contacto`, `/pedidos`, `/404` | Público |
| `/login`, `/registro`, `/verificar` | Público |
| `/cuenta` | Usuario con sesión |
| `/pago/:id`, `/pago/resultado/:estado` | Cliente |
| `/administrador`, `/administrador/menus/nuevo`, `/administrador/menus/editar/:id` | Administrador |

## Deploy

El mismo proyecto funciona en Vercel o Netlify:

1. Importar el repositorio y elegir la rama a publicar.
2. Comando de build: `pnpm build`. Carpeta de salida: `dist`.
3. Cargar `VITE_API_URL` con la URL pública del backend, terminada en `/api`.
4. En el backend, agregar la URL del sitio a `CORS_ORIGINS` y `CLIENT_URL`.

En Vercel, `vercel.json` redirige las rutas de React a `index.html` y permite reenviar `/api/*` hacia el backend para conservar cookies en el mismo origen. En Netlify hay que agregar un archivo `public/_redirects` con `/* /index.html 200`.

### URLs publicadas
- **Frontend (Vercel):** `https://la-brasa-mesa-dev.vercel.app`
- **Backend API (Render):** `https://la-brasa-mesa-backend.onrender.com/api`

## Flujo de trabajo

`main` es producción y `dev` es integración. Cada tarea tiene su rama `feature/C##-descripcion` y entra a `dev` por Pull Request revisado.
