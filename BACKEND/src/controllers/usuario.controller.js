const bcrypt = require('bcryptjs');
const Usuario = require('../models/usuario.model');
const jwtHandler = require('../middlewares/jwtHandler');

const SALT_ROUNDS = 10;

const sinContraseña = ({ contraseña, ...usuario }) => usuario;

// Panel de administración: solo pueden entrar administradores.
const loginUsuario = async (req, res, next) => {
  const { correo, contraseña } = req.body;
  if (!correo || !contraseña) {
    return res.status(400).json({ message: 'Correo y contraseña son obligatorios' });
  }

  try {
    const usuario = await Usuario.findByEmail(correo);
    const valida = usuario && (await bcrypt.compare(contraseña, usuario.contraseña));
    if (!valida) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }
    if (!usuario.esadmin) {
      return res.status(403).json({ message: 'No tienes permisos' });
    }
    const token = jwtHandler.crearToken({ usuario: sinContraseña(usuario) });
    res.json({ token });
  } catch (error) {
    next(error);
  }
};

const registerUsuario = async (req, res, next) => {
  const { nombre, contraseña, apellido, telefono, correo, foto } = req.body;
  if (!nombre || !correo || !contraseña) {
    return res.status(400).json({ message: 'Nombre, correo y contraseña son obligatorios' });
  }

  try {
    const hash = await bcrypt.hash(contraseña, SALT_ROUNDS);
    const usuario = await Usuario.register({ nombre, hash, apellido, telefono, correo, foto });
    res.status(201).json(usuario);
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ message: 'Ya existe un usuario con ese correo' });
    }
    next(error);
  }
};

const getAllUsuarios = async (req, res, next) => {
  try {
    res.json(await Usuario.getAll());
  } catch (error) {
    next(error);
  }
};

const getUsuarioById = async (req, res, next) => {
  try {
    const usuario = await Usuario.getById(req.params.id);
    if (!usuario) {
      return res.status(404).json({ message: 'El usuario no existe' });
    }
    res.json(usuario);
  } catch (error) {
    next(error);
  }
};

const updateUsuario = async (req, res, next) => {
  const { id } = req.params;
  const { nombre, contraseña, apellido, telefono, correo, estado, esadmin, esanfitrion, foto } = req.body;

  try {
    // Una contraseña vacía significa "no cambiarla".
    const hash = contraseña ? await bcrypt.hash(contraseña, SALT_ROUNDS) : null;
    const usuario = await Usuario.update(id, { nombre, hash, apellido, telefono, correo, estado, esadmin, esanfitrion, foto });
    if (!usuario) {
      return res.status(404).json({ message: 'El usuario no existe' });
    }
    res.json(usuario);
  } catch (error) {
    next(error);
  }
};

const deleteUsuarioById = async (req, res, next) => {
  try {
    const eliminado = await Usuario.deleteById(req.params.id);
    if (!eliminado) {
      return res.status(404).json({ message: 'El usuario no existe' });
    }
    res.json({ message: 'Usuario eliminado correctamente' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllUsuarios,
  getUsuarioById,
  loginUsuario,
  registerUsuario,
  updateUsuario,
  deleteUsuarioById,
};
