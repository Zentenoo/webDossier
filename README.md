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

**Autenticación:** el login devuelve un JWT firmado (válido 24 h) y el frontend guarda el estado de la sesión. El middleware `authenticateToken` ya está implementado, pero las rutas todavía no lo aplican: por ahora la protección es solo del lado del cliente.

## Funcionalidades

- Inicio de sesión con JWT. Solo los usuarios con `esadmin = true` entran al panel.
- CRUD de platos, tipos de plato, productos, servicios y usuarios.
- Asignación de platos a cada servicio (tabla `servplato`).
- Gestión de reservas (cambio de estado) y registro de consumos.
- Carga de fotos en base64.

## Requisitos

- Node.js 18 o superior
- PostgreSQL 14 o superior

## Cómo correrlo

### 1. Base de datos

```bash
createdb dossier
psql -d dossier -f database/schema.sql
```

El script crea las tablas y carga datos de prueba. La conexión está en `BACKEND/src/db.js` (por defecto: usuario `postgres`, contraseña `root`, `localhost:5432`). Cámbiala ahí si tu PostgreSQL usa otras credenciales.

### 2. Backend (puerto 3000)

```bash
cd BACKEND
npm install
npm run dev
```

### 3. Frontend

En otra terminal:

```bash
cd FRONT
npm install
npm run dev
```

Abre la URL que muestra Vite (normalmente http://localhost:5173).

### Usuario de prueba

| Correo | Contraseña |
|---|---|
| admin@dossier.test | admin123 |

## API

El archivo `peticion.http` tiene ejemplos de peticiones para la extensión REST Client de VS Code.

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
│   ├── middlewares/   # JWT
│   └── index.js       # Servidor
├── FRONT/src/         # Un módulo por recurso: components, helpers, pages, routes
└── database/schema.sql
```

## Notas

- Este backend y el de clienteDossier usan el puerto 3000, así que hay que correrlos de a uno.
- Proyecto académico (2023). Las credenciales de la base de datos y la clave JWT están escritas en el código para facilitar la ejecución local, y las contraseñas se guardan sin hash. No son configuraciones para producción.
