import { pool } from '../config/db.js';

const positiveId = (value) => Number.isInteger(Number(value)) && Number(value) > 0;
const fail = (res, message) => res.status(400).json({ message });

export async function getSpkOptions(req, res, next) {
  try {
    const [tanaman] = await pool.query('SELECT id, nama FROM tanaman ORDER BY nama');
    res.json({ data: { tanaman } });
  } catch (error) { next(error); }
}

export async function listSpkData(req, res, next) {
  try {
    const table = req.params.resource;
    const queries = {
      keluhan: 'SELECT id, nama, deskripsi FROM keluhan ORDER BY nama',
      kriteria: 'SELECT id, kode, nama, bobot, tipe FROM kriteria_spk ORDER BY kode',
      preferensi: 'SELECT id, label, kriteria_id, bobot_tambahan FROM preferensi_pengguna ORDER BY label',
      'nilai-alternatif': `SELECT na.id, na.tanaman_id, t.nama AS nama_tanaman, na.keluhan_id, k.nama AS nama_keluhan,
        na.kriteria_id, ks.kode, ks.nama AS nama_kriteria, na.nilai FROM nilai_alternatif na
        JOIN tanaman t ON t.id = na.tanaman_id JOIN keluhan k ON k.id = na.keluhan_id
        JOIN kriteria_spk ks ON ks.id = na.kriteria_id ORDER BY k.nama, t.nama, ks.kode`,
    };
    if (!queries[table]) return res.status(404).json({ message: 'Jenis data SPK tidak ditemukan.' });
    const [data] = await pool.query(queries[table]);
    res.json({ data });
  } catch (error) { next(error); }
}

export async function createSpkData(req, res, next) {
  try {
    const { resource } = req.params;
    const body = req.body || {};
    if (resource === 'kriteria' && (!body.kode?.trim() || !body.nama?.trim() || !(Number(body.bobot) > 0) || !['benefit', 'cost'].includes(body.tipe))) return fail(res, 'Kode, nama, bobot positif, dan tipe kriteria wajib valid.');
    if (resource === 'preferensi' && (!body.label?.trim() || !positiveId(body.kriteria_id) || !Number.isFinite(Number(body.bobot_tambahan)) || Number(body.bobot_tambahan) < 0)) return fail(res, 'Label, kriteria, dan bobot tambahan wajib valid.');
    if (resource === 'nilai-alternatif' && (![body.tanaman_id, body.keluhan_id, body.kriteria_id].every(positiveId) || !Number.isFinite(Number(body.nilai)) || Number(body.nilai) < 1 || Number(body.nilai) > 5)) return fail(res, 'Tanaman, keluhan, kriteria, dan nilai 1-5 wajib valid.');
    if (resource === 'keluhan' && !body.nama?.trim()) return fail(res, 'Nama keluhan wajib diisi.');
    let result;
    if (resource === 'keluhan') {
      if (!body.nama?.trim()) return fail(res, 'Nama keluhan wajib diisi.');
      [result] = await pool.execute('INSERT INTO keluhan (nama, deskripsi) VALUES (?, ?)', [body.nama.trim(), body.deskripsi || null]);
    } else if (resource === 'kriteria') {
      const bobot = Number(body.bobot);
      if (!body.kode?.trim() || !body.nama?.trim() || !Number.isFinite(bobot) || bobot <= 0 || !['benefit', 'cost'].includes(body.tipe)) return fail(res, 'Kode, nama, bobot positif, dan tipe kriteria wajib valid.');
      [result] = await pool.execute('INSERT INTO kriteria_spk (kode, nama, bobot, tipe) VALUES (?, ?, ?, ?)', [body.kode.trim(), body.nama.trim(), bobot, body.tipe]);
    } else if (resource === 'preferensi') {
      const tambahan = Number(body.bobot_tambahan);
      if (!body.label?.trim() || !positiveId(body.kriteria_id) || !Number.isFinite(tambahan) || tambahan < 0) return fail(res, 'Label, kriteria, dan bobot tambahan wajib valid.');
      [result] = await pool.execute('INSERT INTO preferensi_pengguna (label, kriteria_id, bobot_tambahan) VALUES (?, ?, ?)', [body.label.trim(), Number(body.kriteria_id), tambahan]);
    } else if (resource === 'nilai-alternatif') {
      const nilai = Number(body.nilai);
      if (![body.tanaman_id, body.keluhan_id, body.kriteria_id].every(positiveId) || !Number.isFinite(nilai) || nilai < 1 || nilai > 5) return fail(res, 'Tanaman, keluhan, kriteria, dan nilai 1-5 wajib valid.');
      [result] = await pool.execute(`INSERT INTO nilai_alternatif (tanaman_id, keluhan_id, kriteria_id, nilai)
        VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE nilai = VALUES(nilai)`, [Number(body.tanaman_id), Number(body.keluhan_id), Number(body.kriteria_id), nilai]);
    } else return res.status(404).json({ message: 'Jenis data SPK tidak ditemukan.' });
    res.status(201).json({ message: 'Data SPK tersimpan.', id: result.insertId });
  } catch (error) { next(error); }
}

export async function updateSpkData(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!positiveId(id)) return fail(res, 'ID tidak valid.');
    const { resource } = req.params;
    const body = req.body || {};
    const updates = {
      keluhan: { sql: 'UPDATE keluhan SET nama = ?, deskripsi = ? WHERE id = ?', values: [body.nama?.trim(), body.deskripsi || null] },
      kriteria: { sql: 'UPDATE kriteria_spk SET kode = ?, nama = ?, bobot = ?, tipe = ? WHERE id = ?', values: [body.kode?.trim(), body.nama?.trim(), Number(body.bobot), body.tipe] },
      preferensi: { sql: 'UPDATE preferensi_pengguna SET label = ?, kriteria_id = ?, bobot_tambahan = ? WHERE id = ?', values: [body.label?.trim(), Number(body.kriteria_id), Number(body.bobot_tambahan)] },
      'nilai-alternatif': { sql: 'UPDATE nilai_alternatif SET tanaman_id = ?, keluhan_id = ?, kriteria_id = ?, nilai = ? WHERE id = ?', values: [Number(body.tanaman_id), Number(body.keluhan_id), Number(body.kriteria_id), Number(body.nilai)] },
    };
    const update = updates[resource];
    if (!update) return res.status(404).json({ message: 'Jenis data SPK tidak ditemukan.' });
    if (resource === 'keluhan' && !body.nama?.trim()) return fail(res, 'Nama keluhan wajib diisi.');
    if (resource === 'kriteria' && (!body.kode?.trim() || !body.nama?.trim() || !(Number(body.bobot) > 0) || !['benefit', 'cost'].includes(body.tipe))) return fail(res, 'Kode, nama, bobot positif, dan tipe kriteria wajib valid.');
    if (resource === 'preferensi' && (!body.label?.trim() || !positiveId(body.kriteria_id) || !Number.isFinite(Number(body.bobot_tambahan)) || Number(body.bobot_tambahan) < 0)) return fail(res, 'Label, kriteria, dan bobot tambahan wajib valid.');
    if (resource === 'nilai-alternatif' && (![body.tanaman_id, body.keluhan_id, body.kriteria_id].every(positiveId) || !Number.isFinite(Number(body.nilai)) || Number(body.nilai) < 1 || Number(body.nilai) > 5)) return fail(res, 'Tanaman, keluhan, kriteria, dan nilai 1-5 wajib valid.');
    if (update.values.some((value) => value === undefined || (typeof value === 'number' && !Number.isFinite(value)))) return fail(res, 'Data SPK tidak valid.');
    const [result] = await pool.execute(update.sql, [...update.values, id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Data SPK tidak ditemukan.' });
    res.json({ message: 'Data SPK diperbarui.' });
  } catch (error) { next(error); }
}

export async function deleteSpkData(req, res, next) {
  try {
    if (!positiveId(req.params.id)) return fail(res, 'ID tidak valid.');
    const tables = { keluhan: 'keluhan', kriteria: 'kriteria_spk', preferensi: 'preferensi_pengguna', 'nilai-alternatif': 'nilai_alternatif' };
    const table = tables[req.params.resource];
    if (!table) return res.status(404).json({ message: 'Jenis data SPK tidak ditemukan.' });
    const [result] = await pool.execute(`DELETE FROM ${table} WHERE id = ?`, [Number(req.params.id)]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Data SPK tidak ditemukan.' });
    res.json({ message: 'Data SPK dihapus.' });
  } catch (error) { next(error); }
}
