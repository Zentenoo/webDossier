const pool = require('../db');

// Columnas que se pueden devolver al cliente: nunca incluye la contraseña.
const PUBLIC_COLUMNS = 'id, nombre, apellido, telefono, correo, estado, esadmin, esanfitrion, foto';

const Usuario = {
  // Uso interno (login): incluye el hash de la contraseña.
  async findByEmail(correo) {
    const result = await pool.query('SELECT * FROM usuario WHERE correo = $1', [correo]);
    return result.rows[0];
  },

  async register({ nombre, hash, apellido, telefono, correo, foto, estado = true, esadmin = false, esanfitrion = false }) {
    const result = await pool.query(
      `INSERT INTO usuario (nombre, "contraseña", apellido, telefono, correo, estado, esadmin, esanfitrion, foto)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING ${PUBLIC_COLUMNS}`,
      [nombre, hash, apellido, telefono, correo, estado, esadmin, esanfitrion, foto]
    );
    return result.rows[0];
  },

  async getById(id) {
    const result = await pool.query(`SELECT ${PUBLIC_COLUMNS} FROM usuario WHERE id = $1`, [id]);
    return result.rows[0];
  },

  async getAll() {
    const result = await pool.query(`SELECT ${PUBLIC_COLUMNS} FROM usuario ORDER BY id`);
    return result.rows;
  },

  async deleteById(id) {
    const result = await pool.query('DELETE FROM usuario WHERE id = $1', [id]);
    return result.rowCount > 0;
  },

  // Si "hash" es null, la contraseña no cambia.
  async update(id, { nombre, hash, apellido, telefono, correo, estado, esadmin, esanfitrion, foto }) {
    const result = await pool.query(
      `UPDATE usuario SET nombre = $2, "contraseña" = COALESCE($3, "contraseña"), apellido = $4, telefono = $5,
              correo = $6, estado = $7, esadmin = $8, esanfitrion = $9, foto = $10
       WHERE id = $1 RETURNING ${PUBLIC_COLUMNS}`,
      [id, nombre, hash, apellido, telefono, correo, estado, esadmin, esanfitrion, foto]
    );
    return result.rows[0];
  },
};

module.exports = Usuario;
