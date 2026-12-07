import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';

function publicUser(user) {
  return {
    id: user.id,
    nama: user.nama,
    email: user.email,
    role: user.role,
    no_telepon: user.no_telepon,
    foto_profil: user.foto_profil,
  };
}

function createToken(user) {
  return jwt.sign(
    { id: user.id, nama: user.nama, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' },
  );
}

export async function register(req, res, next) {
  try {
    const body = req.body || {};
    const nama = typeof body.nama === 'string' ? body.nama.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const noTelepon = typeof body.no_telepon === 'string' ? body.no_telepon.trim() : '';
    if (!nama || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8) {
      return res.status(400).json({ message: 'Nama wajib diisi, email harus valid, dan password minimal 8 karakter.' });
    }
    const normalizedEmail = email;
    const [existing] = await pool.execute('SELECT id FROM users WHERE email = ? LIMIT 1', [normalizedEmail]);
    if (existing.length) return res.status(409).json({ message: 'Email sudah terdaftar.' });

    const hash = await bcrypt.hash(password, 12);
    const [result] = await pool.execute(
      'INSERT INTO users (nama, email, password, role, no_telepon) VALUES (?, ?, ?, ?, ?)',
      [nama, normalizedEmail, hash, 'user', noTelepon || null],
    );
    const user = { id: result.insertId, nama, email: normalizedEmail, role: 'user', no_telepon: noTelepon || null };
    res.status(201).json({ token: createToken(user), user });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Email sudah terdaftar.' });
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const body = req.body || {};
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    if (!email || !password) return res.status(400).json({ message: 'Email dan password wajib diisi.' });
    const [rows] = await pool.execute('SELECT * FROM users WHERE email = ? LIMIT 1', [email]);
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Email atau password tidak sesuai.' });
    }
    res.json({ token: createToken(user), user: publicUser(user) });
  } catch (error) {
    next(error);
  }
}

export async function me(req, res, next) {
  try {
    const [rows] = await pool.execute(
      'SELECT id, nama, email, role, no_telepon, foto_profil FROM users WHERE id = ? LIMIT 1',
      [req.user.id],
    );
    if (!rows[0]) return res.status(404).json({ message: 'Pengguna tidak ditemukan.' });
    res.json({ user: rows[0] });
  } catch (error) {
    next(error);
  }
}
