-- Esquema de la base de datos "dossier"
-- Compartido por webDossier (panel de administración) y clienteDossier (sitio para clientes).
-- Uso:
--   createdb dossier
--   psql -d dossier -f database/schema.sql

DROP TABLE IF EXISTS consumo, reserva, servplato, plato, tipoplato, producto, servicio, usuario CASCADE;

CREATE TABLE usuario (
    id           SERIAL PRIMARY KEY,
    nombre       VARCHAR(100) NOT NULL,
    apellido     VARCHAR(100),
    telefono     VARCHAR(30),
    correo       VARCHAR(150) NOT NULL UNIQUE,
    "contraseña" VARCHAR(255) NOT NULL,  -- hash bcrypt, nunca texto plano
    estado       BOOLEAN NOT NULL DEFAULT TRUE,
    esadmin      BOOLEAN NOT NULL DEFAULT FALSE,
    esanfitrion  BOOLEAN NOT NULL DEFAULT FALSE,
    foto         TEXT
);

CREATE TABLE tipoplato (
    id          SERIAL PRIMARY KEY,
    nombre      VARCHAR(100) NOT NULL,
    descripcion TEXT
);

CREATE TABLE plato (
    id          SERIAL PRIMARY KEY,
    nombre      VARCHAR(100) NOT NULL,
    descripcion TEXT,
    estado      BOOLEAN NOT NULL DEFAULT TRUE,
    foto        TEXT,
    tipoplatoid INTEGER NOT NULL REFERENCES tipoplato(id) ON DELETE CASCADE
);

CREATE TABLE producto (
    id          SERIAL PRIMARY KEY,
    nombre      VARCHAR(100) NOT NULL,
    descripcion TEXT,
    precio      NUMERIC(10,2) NOT NULL DEFAULT 0,
    stock       INTEGER NOT NULL DEFAULT 0,
    estado      BOOLEAN NOT NULL DEFAULT TRUE,
    foto        TEXT
);

-- "fotos" lo usa el panel de administración y "foto" el sitio de clientes.
CREATE TABLE servicio (
    id          SERIAL PRIMARY KEY,
    nombre      VARCHAR(150) NOT NULL,
    descripcion TEXT,
    fechainicio DATE,
    fechafin    DATE,
    cupo        INTEGER NOT NULL DEFAULT 0,
    precio      NUMERIC(10,2) NOT NULL DEFAULT 0,
    estado      BOOLEAN NOT NULL DEFAULT TRUE,
    fotos       TEXT,
    foto        TEXT
);

CREATE TABLE servplato (
    id         SERIAL PRIMARY KEY,
    platoid    INTEGER NOT NULL REFERENCES plato(id) ON DELETE CASCADE,
    servicioid INTEGER NOT NULL REFERENCES servicio(id) ON DELETE CASCADE
);

CREATE TABLE reserva (
    id            SERIAL PRIMARY KEY,
    fechareserva  DATE NOT NULL DEFAULT CURRENT_DATE,
    fechaservicio DATE,
    cupo          INTEGER NOT NULL DEFAULT 1,
    observacion   TEXT,
    estado        BOOLEAN NOT NULL DEFAULT TRUE,
    total         NUMERIC(10,2) NOT NULL DEFAULT 0,
    usuarioid     INTEGER NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
    servicioid    INTEGER NOT NULL REFERENCES servicio(id) ON DELETE CASCADE
);

CREATE TABLE consumo (
    id        SERIAL PRIMARY KEY,
    fecha     DATE NOT NULL DEFAULT CURRENT_DATE,
    estado    BOOLEAN NOT NULL DEFAULT TRUE,
    total     NUMERIC(10,2) NOT NULL DEFAULT 0,
    reservaid INTEGER NOT NULL REFERENCES reserva(id) ON DELETE CASCADE
);

-- ---------------------------------------------------------------
-- Datos de prueba
-- ---------------------------------------------------------------
-- Contraseñas: admin123 y cliente123 (guardadas como hash bcrypt)
INSERT INTO usuario (nombre, apellido, telefono, correo, "contraseña", esadmin, esanfitrion) VALUES
  ('Admin',  'Demo',    '70000000', 'admin@dossier.test',   '$2b$10$3aIZp.T6BEOnvJzRsukazuRN8EksKcrA9A0arPX7InfeRmeptQcSi', TRUE,  FALSE),
  ('Ana',    'Cliente', '70000001', 'cliente@dossier.test', '$2b$10$1eQE3CYF93STNS1qn6BCqOyPXOervvdnBfePcD4dZM.0rhVepXLZW', FALSE, FALSE);

INSERT INTO tipoplato (nombre, descripcion) VALUES
  ('Entrada',      'Platos para abrir el apetito'),
  ('Plato fuerte', 'Platos principales'),
  ('Postre',       'Dulces y postres');

INSERT INTO plato (nombre, descripcion, tipoplatoid) VALUES
  ('Ensalada de quinua', 'Quinua, tomate, palta y limón', 1),
  ('Saice tarijeño',     'Guiso tradicional de carne picada', 2),
  ('Pique macho',        'Carne, salchicha, papas y locoto', 2),
  ('Helado de canela',   'Postre tradicional', 3);

INSERT INTO producto (nombre, descripcion, precio, stock) VALUES
  ('Vino tarijeño',  'Botella 750 ml', 85.00, 24),
  ('Agua mineral',   'Botella 500 ml',  8.00, 100);

INSERT INTO servicio (nombre, descripcion, fechainicio, fechafin, cupo, precio) VALUES
  ('Almuerzo ejecutivo', 'Menú del día con entrada, plato fuerte y postre', '2026-01-01', '2026-12-31', 40, 45.00),
  ('Cena de gala',       'Evento con menú de tres tiempos',                 '2026-06-01', '2026-12-31', 80, 180.00);

INSERT INTO servplato (platoid, servicioid) VALUES (1,1),(2,1),(4,1),(1,2),(3,2),(4,2);

INSERT INTO reserva (fechaservicio, cupo, observacion, total, usuarioid, servicioid) VALUES
  ('2026-12-24', 4, 'Mesa cerca de la ventana', 180.00, 2, 1);

INSERT INTO consumo (estado, total, reservaid) VALUES (TRUE, 180.00, 1);
