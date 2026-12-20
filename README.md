# Dossier: panel de administración de restaurante

Sistema web para administrar un restaurante de eventos: platos y tipos de plato, productos, servicios (menús y eventos con cupo y fechas), reservas, consumos y usuarios. Este repositorio es el **panel de administración**. El sitio para clientes está en [clienteDossier](https://github.com/Zentenoo/clienteDossier) y usa la misma base de datos.

## Tecnologías

| Capa | Stack |
|---|---|
| Frontend | React 18, Vite, React Router, Bootstrap 5, Axios, SweetAlert2 |
| Backend | Node.js, Express, JWT (`jsonwebtoken`), Morgan |
| Base de datos | PostgreSQL |

## Arquitectura

**Cliente-servidor con API REST.** El frontend (SPA en React) y el backend (API en Express) son aplicaciones separadas que se comunican por HTTP con JSON. Comparten la base PostgreSQL con [clienteDossier](https://github.com/Zentenoo/clienteDossier).

```
React (Vite)  ──HTTP/JSON──▶  Express  ──SQL──▶  PostgreSQL
                               ▲
              clienteDossier ──┘  (misma base de datos)
```

**Backend en capas** (inspirado en MVC, sin vistas):

| Capa | Carpeta | Responsabilidad |
|---|---|---|
| Rutas | `routes/` | Asocia cada URL y verbo HTTP a un controlador |
| Controladores | `controllers/` | Lee la petición, valida, arma la respuesta y el código HTTP |
| Modelos | `models/` | Consultas SQL parametrizadas con `pg` (acceso a datos) |
| Middlewares | `middlewares/` | Firma y verificación de JWT, manejo centralizado de errores |

**Frontend organizado por funcionalidad** (*feature-based*): cada recurso (Plato, Servicios, Reserva…) es un módulo con sus propios `components/` (presentación), `helpers/` (llamadas a la API con Axios), `pages/` (pantallas) y `routes/` (subrutas). El estado de sesión se comparte con Context API (`AuthContext`).

**Seguridad:**
- Contraseñas guardadas con hash **bcrypt**; ninguna respuesta de la API ni el token incluyen la contraseña.
- Login con **JWT** (`Authorization: Bearer <token>`). Una sola política de acceso en `index.js` exige token de administrador en todas las rutas, salvo `POST /login`.
- El frontend agrega el token a cada petición con un interceptor de Axios (`src/config/api.js`) y cierra la sesión si la API responde 401.
- Configuración y secretos (base de datos, clave JWT, CORS) en variables de entorno (`.env`), fuera del código.

## Funcionalidades

- Inicio de sesión con JWT. Solo los usuarios con `esadmin = true` entran al panel.
- API protegida: sin un token de administrador válido responde 401/403.
- CRUD de platos, tipos de plato, productos, servicios y usuarios.
- Asignación de platos a cada servicio (tabla `servplato`).
- Gestión de reservas (cambio de estado) y registro de consumos.
- Carga de fotos en base64.

## Requisitos

- Node.js 18 o superior
- PostgreSQL 14 o superior

## Cómo correrlo

### 1. Base de datos

**Con Docker** (recomendado):

```bash
docker compose up -d
```

Levanta PostgreSQL en `localhost:5432` (usuario `postgres`, contraseña `root`, base `dossier`) y carga `database/schema.sql` automáticamente.

**Con un PostgreSQL instalado:**

```bash
createdb dossier
psql -d dossier -f database/schema.sql
```

El script crea las tablas y carga datos de prueba (las contraseñas ya van con hash).

### 2. Backend (puerto 3000)

```bash
cd BACKEND
cp .env.example .env     # en Windows: copy .env.example .env
npm install
npm run dev
```

Edita `.env` con los datos de tu PostgreSQL y una clave `JWT_SECRET` propia:

| Variable | Para qué sirve | Valor por defecto |
|---|---|---|
| `PORT` | Puerto de la API | `3000` |
| `CORS_ORIGIN` | URL del frontend autorizada | `http://localhost:5173` |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Conexión a PostgreSQL | `localhost`, `5432`, `postgres`, —, `dossier` |
| `JWT_SECRET` | Clave para firmar los tokens (**obligatoria**) | — |
| `JWT_EXPIRES_IN` | Duración de la sesión | `24h` |

### 3. Frontend (puerto 5173)

En otra terminal:

```bash
cd FRONT
npm install
npm run dev
```

Abre http://localhost:5173. Si la API corre en otra dirección, crea `FRONT/.env` a partir de `.env.example` y cambia `VITE_API_URL`.

### Usuario de prueba

| Correo | Contraseña |
|---|---|
| admin@dossier.test | admin123 |

## API

El archivo `peticion.http` tiene ejemplos de peticiones para la extensión REST Client de VS Code.

Todas las rutas, salvo `POST /login`, requieren el encabezado `Authorization: Bearer <token>` de un administrador.

| Recurso | Endpoints |
|---|---|
| Autenticación | `POST /login`, `POST /register` |
| Platos | `GET/POST /plato`, `GET/PUT/DELETE /plato/:id` |
| Tipos de plato | `GET/POST /tipo_plato`, `GET/PUT/DELETE /tipo_plato/:id` |
| Productos | `/producto`, `/producto/:id` |
| Servicios | `/servicio`, `/servicio/:id` |
| Platos por servicio | `/servplato`, `/servplato/:id` |
| Reservas | `/reserva`, `/reserva/:id` |
| Consumos | `/consumo`, `/consumo/:id` |
| Usuarios | `/usuario`, `/usuario/:id` |

## Estructura

```
webDossier/
├── BACKEND/src/
│   ├── controllers/   # Lógica de cada recurso
│   ├── models/        # Consultas SQL (pg)
│   ├── routes/        # Rutas de Express
│   ├── middlewares/   # JWT: authenticateToken, requireAdmin
│   ├── config.js      # Lee las variables de entorno
│   └── index.js       # Servidor y política de acceso
├── FRONT/src/
│   ├── config/api.js  # URL de la API y token en cada petición (Axios)
│   └── ...            # Un módulo por recurso: components, helpers, pages, routes
├── database/schema.sql  # Tablas y datos de prueba
└── docker-compose.yml   # PostgreSQL listo para usar
```

## Notas

- Panel de administración en los puertos 3000 (API) y 5173 (web); el sitio de clientes usa 3001 y 5174, así que se pueden correr los dos a la vez.
- Proyecto académico (2023), mejorado en 2026: configuración por variables de entorno, contraseñas con bcrypt y API protegida con JWT.
