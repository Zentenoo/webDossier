const jwtHandler = require('./jwtHandler');

// Lee el token del encabezado "Authorization: Bearer <token>"
// (también acepta el token solo, por compatibilidad).
const leerToken = (req) => {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7) : header;
};

// Exige un usuario autenticado. Deja sus datos en req.user.
const authenticateToken = (req, res, next) => {
  const token = leerToken(req);
  if (!token) {
    return res.status(401).json({ message: 'Token no proporcionado' });
  }
  try {
    req.user = jwtHandler.verificarToken(token).usuario;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token inválido o expirado' });
  }
};

// Exige que el usuario autenticado sea administrador.
const requireAdmin = (req, res, next) => {
  authenticateToken(req, res, () => {
    if (!req.user?.esadmin) {
      return res.status(403).json({ message: 'Requiere permisos de administrador' });
    }
    next();
  });
};

module.exports = { authenticateToken, requireAdmin };
