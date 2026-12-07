import { pool } from '../config/db.js';
import { attachCategories } from '../utils/plantData.js';

export async function listCategories(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT k.id, k.nama, k.color, COUNT(DISTINCT tk.tanaman_id) AS total_tanaman
       FROM kategori k LEFT JOIN tanaman_kategori tk ON tk.kategori_id = k.id
       GROUP BY k.id, k.nama, k.color ORDER BY k.nama`,
    );
    res.json({ data: rows });
  } catch (error) {
    next(error);
  }
}

export async function listPlants(req, res, next) {
  try {
    const q = String(req.query.q || '').trim().slice(0, 120);
    const rawCategoryIds = Array.isArray(req.query.kategori)
      ? req.query.kategori.flatMap((value) => String(value).split(','))
      : String(req.query.kategori || '').split(',');
    const categoryIds = [...new Set(rawCategoryIds.map(Number).filter((id) => Number.isInteger(id) && id > 0))];
    const page = Math.max(1, Number.parseInt(req.query.page || '1', 10) || 1);
    const limit = Math.min(48, Math.max(1, Number.parseInt(req.query.limit || '12', 10) || 12));
    const offset = (page - 1) * limit;
    const where = [];
    const params = [];

    for (const categoryId of categoryIds) {
      where.push('EXISTS (SELECT 1 FROM tanaman_kategori tc WHERE tc.tanaman_id = t.id AND tc.kategori_id = ?)');
      params.push(categoryId);
    }
    if (q) {
      const match = `%${q}%`;
      where.push(`(
        t.nama LIKE ? OR t.nama_latin LIKE ? OR t.bagian LIKE ? OR
        t.manfaat_utama LIKE ? OR t.cara_pengolahan LIKE ? OR t.cara_menanam LIKE ? OR
        EXISTS (
          SELECT 1 FROM tanaman_kategori tk
          JOIN kategori_keyword kk ON kk.kategori_id = tk.kategori_id
          WHERE tk.tanaman_id = t.id AND LOWER(?) LIKE CONCAT('%', LOWER(kk.keyword), '%')
        )
      )`);
      params.push(match, match, match, match, match, match, q);
    }
    const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const [countRows] = await pool.execute(`SELECT COUNT(*) AS total FROM tanaman t ${clause}`, params);
    const total = countRows[0].total;
    const [rows] = await pool.execute(
      `SELECT t.*,
         (SELECT COALESCE(AVG(r.rating), 0) FROM ulasan_tanaman r WHERE r.tanaman_id = t.id) AS rating_rata_rata,
         (SELECT COUNT(*) FROM ulasan_tanaman r WHERE r.tanaman_id = t.id) AS total_ulasan
       FROM tanaman t ${clause} ORDER BY t.nama ASC LIMIT ? OFFSET ?`,
      [...params, limit, offset],
    );
    if (q && req.user?.id) {
      await pool.execute('INSERT INTO riwayat_pencarian (user_id, keyword, total_hasil) VALUES (?, ?, ?)', [req.user.id, q, total]);
    }
    let plants = await attachCategories(rows);
    if (req.user?.id && plants.length) {
      const ids = plants.map((plant) => plant.id);
      const [savedRows] = await pool.execute(
        `SELECT tanaman_id FROM tanaman_favorit WHERE user_id = ? AND tanaman_id IN (${ids.map(() => '?').join(',')})`,
        [req.user.id, ...ids],
      );
      const savedIds = new Set(savedRows.map((row) => String(row.tanaman_id)));
      plants = plants.map((plant) => ({ ...plant, favorit_disimpan: savedIds.has(String(plant.id)) }));
    } else {
      plants = plants.map((plant) => ({ ...plant, favorit_disimpan: false }));
    }
    res.json({ data: plants, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) {
    next(error);
  }
}

export async function getPlant(req, res, next) {
  try {
    const [rows] = await pool.execute('SELECT * FROM tanaman WHERE id = ? LIMIT 1', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ message: 'Tanaman tidak ditemukan.' });
    const [plants, reviewRows] = await Promise.all([
      attachCategories([rows[0]]),
      pool.execute(
        `SELECT u.id AS user_id, u.nama AS nama_pengguna, u.foto_profil, r.rating, r.komentar
         FROM ulasan_tanaman r JOIN users u ON u.id = r.user_id
         WHERE r.tanaman_id = ? ORDER BY r.id DESC LIMIT 20`,
        [req.params.id],
      ),
    ]);
    const [summaryRows] = await pool.execute(
      'SELECT COUNT(*) AS total_ulasan, COALESCE(AVG(rating), 0) AS rating_rata_rata FROM ulasan_tanaman WHERE tanaman_id = ?',
      [req.params.id],
    );
    res.json({ data: { ...plants[0], ulasan: reviewRows[0], ...summaryRows[0] } });
  } catch (error) {
    next(error);
  }
}

export async function createReview(req, res, next) {
  try {
    const body = req.body || {};
    const rating = Number(body.rating);
    const komentar = String(body.komentar || '').trim();
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating harus berupa angka 1 sampai 5.' });
    }
    if (!komentar) return res.status(400).json({ message: 'Komentar ulasan wajib diisi.' });
    if (komentar.length > 2000) return res.status(400).json({ message: 'Komentar maksimal 2000 karakter.' });
    const [plantRows] = await pool.execute('SELECT id FROM tanaman WHERE id = ? LIMIT 1', [req.params.id]);
    if (!plantRows.length) return res.status(404).json({ message: 'Tanaman tidak ditemukan.' });
    const [result] = await pool.execute(
      'INSERT INTO ulasan_tanaman (user_id, tanaman_id, rating, komentar) VALUES (?, ?, ?, ?)',
      [req.user.id, req.params.id, rating, komentar],
    );
    res.status(201).json({ message: 'Ulasan berhasil ditambahkan.', id: result.insertId });
  } catch (error) {
    next(error);
  }
}
