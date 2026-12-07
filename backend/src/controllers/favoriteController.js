import { pool } from '../config/db.js';
import { attachCategories } from '../utils/plantData.js';

export async function listFavorites(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT t.*, f.catatan_pribadi, f.id AS favorit_id, 1 AS favorit_disimpan,
         (SELECT COALESCE(AVG(r.rating), 0) FROM ulasan_tanaman r WHERE r.tanaman_id = t.id) AS rating_rata_rata,
         (SELECT COUNT(*) FROM ulasan_tanaman r WHERE r.tanaman_id = t.id) AS total_ulasan
       FROM tanaman_favorit f JOIN tanaman t ON t.id = f.tanaman_id
       WHERE f.user_id = ? ORDER BY f.id DESC`,
      [req.user.id],
    );
    res.json({ data: await attachCategories(rows) });
  } catch (error) {
    next(error);
  }
}

export async function saveFavorite(req, res, next) {
  try {
    const body = req.body || {};
    const tanamanId = Number(body.tanaman_id);
    const catatan = String(body.catatan_pribadi || '').trim().slice(0, 1000) || null;
    if (!Number.isInteger(tanamanId) || tanamanId < 1) return res.status(400).json({ message: 'ID tanaman tidak valid.' });
    const [plants] = await pool.execute('SELECT id FROM tanaman WHERE id = ? LIMIT 1', [tanamanId]);
    if (!plants.length) return res.status(404).json({ message: 'Tanaman tidak ditemukan.' });
    const [existing] = await pool.execute(
      'SELECT id FROM tanaman_favorit WHERE user_id = ? AND tanaman_id = ? LIMIT 1',
      [req.user.id, tanamanId],
    );
    if (existing.length) {
      await pool.execute('UPDATE tanaman_favorit SET catatan_pribadi = ? WHERE id = ?', [catatan, existing[0].id]);
    } else {
      await pool.execute(
        'INSERT INTO tanaman_favorit (user_id, tanaman_id, catatan_pribadi) VALUES (?, ?, ?)',
        [req.user.id, tanamanId, catatan],
      );
    }
    res.status(existing.length ? 200 : 201).json({ message: 'Tanaman tersimpan di favorit.' });
  } catch (error) {
    next(error);
  }
}

export async function removeFavorite(req, res, next) {
  try {
    await pool.execute('DELETE FROM tanaman_favorit WHERE user_id = ? AND tanaman_id = ?', [req.user.id, req.params.tanamanId]);
    res.json({ message: 'Tanaman dihapus dari favorit.' });
  } catch (error) {
    next(error);
  }
}
