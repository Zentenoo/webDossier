const express = require('express');
const morgan = require('morgan');
const cors = require('cors');

const config = require('./config');
const { requireAdmin } = require('./middlewares/authenticateToken');

const platosRoute = require('./routes/plato.route');
const tipoPlato = require('./routes/tipoPlato.route');
const servicio = require('./routes/servicio.route');
const usuarioRoute = require('./routes/usuario.route');
const productoRoute = require('./routes/producto.route');
const servplatoRoute = require('./routes/servplato.route');
const reservaRoute = require('./routes/reserva.route');
const consumoRoute = require('./routes/consumo.route');

const app = express();
app.use(express.json({ limit: '10mb' })); // Permite subir fotos en base64
app.use(cors({ origin: config.corsOrigin }));
app.use(morgan('dev'));

// Política de acceso del panel de administración:
// todo requiere un token de administrador, salvo el inicio de sesión.
const RUTAS_PUBLICAS = ['POST /login'];
app.use((req, res, next) => {
  if (RUTAS_PUBLICAS.includes(`${req.method} ${req.path}`)) return next();
  return requireAdmin(req, res, next);
});

app.use(productoRoute);
app.use(platosRoute);
app.use(tipoPlato);
app.use(servicio);
app.use(usuarioRoute);
app.use(servplatoRoute);
app.use(reservaRoute);
app.use(consumoRoute);

app.use((err, req, res, next) => {
  console.error(err);
  return res.status(err.status || 500).json({ message: err.message });
});

app.listen(config.port, () => {
  console.log(`API de administración en http://localhost:${config.port}`);
});
