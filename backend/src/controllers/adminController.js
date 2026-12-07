import { pool } from '../config/db.js';

export async function getSummary(req, res, next) {
  try {
    const [plants, categories, reviews, searches, popularCategories, popularSearches] = await Promise.all([
      pool.execute('SELECT COUNT(*) AS total FROM tanaman'),
      pool.execute('SELECT COUNT(*) AS total FROM kategori'),
      pool.execute('SELECT COUNT(*) AS total FROM ulasan_tanaman'),
      pool.execute('SELECT COUNT(*) AS total FROM riwayat_pencarian'),
      pool.execute(
        `SELECT k.id, k.nama, k.color, COUNT(DISTINCT tk.tanaman_id) AS total_tanaman
         FROM kategori k LEFT JOIN tanaman_kategori tk ON tk.kategori_id = k.id
         GROUP BY k.id, k.nama, k.color ORDER BY total_tanaman DESC, k.nama ASC LIMIT 5`,
      ),
      pool.execute(
        `SELECT keyword, COUNT(*) AS total_pencarian
         FROM riwayat_pencarian GROUP BY keyword ORDER BY total_pencarian DESC LIMIT 5`,
      ),
    ]);
    res.json({
      data: {
        total_tanaman: plants[0][0].total,
        total_kategori: categories[0][0].total,
        total_ulasan: reviews[0][0].total,
        total_pencarian: searches[0][0].total,
        kategori_terpopuler: popularCategories[0],
        pencarian_terbanyak: popularSearches[0],
      },
    });
  } catch (error) {
    next(error);
  }
}

function readPlantInput(body) {
  body = body || {};
  const nama = String(body.nama || '').trim();
  if (!nama) return { error: 'Nama tanaman wajib diisi.' };
  if (body.tanggal_tanam) {
    const dateText = String(body.tanggal_tanam);
    const parts = dateText.split('-').map(Number);
    const parsed = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateText) || parsed.toISOString().slice(0, 10) !== dateText) {
      return { error: 'Tanggal tanam harus berupa tanggal yang valid dengan format YYYY-MM-DD.' };
    }
  }
  const kategoriIds = [...new Set((Array.isArray(body.kategori_ids) ? body.kategori_ids : [])
    .map(Number).filter((id) => Number.isInteger(id) && id > 0))];
  return {
    value: {
      nomor: body.nomor === undefined || body.nomor === '' ? null : String(body.nomor).trim(),
      nama,
      nama_latin: String(body.nama_latin || '').trim() || null,
      tanggal_tanam: body.tanggal_tanam || null,
      bagian: String(body.bagian || '').trim() || null,
      manfaat_utama: String(body.manfaat_utama || '').trim() || null,
      cara_pengolahan: String(body.cara_pengolahan || '').trim() || null,
      cara_menanam: String(body.cara_menanam || '').trim() || null,
      kategoriIds,
    },
  };
}

async function validateCategories(ids) {
  if (!ids.length) return true;
  const [rows] = await pool.execute(`SELECT id FROM kategori WHERE id IN (${ids.map(() => '?').join(',')})`, ids);
  return rows.length === ids.length;
}

async function replacePlantCategories(connection, plantId, ids) {
  await connection.execute('DELETE FROM tanaman_kategori WHERE tanaman_id = ?', [plantId]);
  if (ids.length) {
    const values = ids.map(() => '(?, ?)').join(',');
    await connection.execute(
      `INSERT INTO tanaman_kategori (tanaman_id, kategori_id) VALUES ${values}`,
      ids.flatMap((categoryId) => [plantId, categoryId]),
    );
  }
}

export async function createPlant(req, res, next) {
  const input = readPlantInput(req.body);
  if (input.error) return res.status(400).json({ message: input.error });
  try {
    const p = input.value;
    if (!(await validateCategories(p.kategoriIds))) return res.status(400).json({ message: 'Salah satu kategori tidak ditemukan.' });
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [result] = await connection.execute(
        `INSERT INTO tanaman
         (nomor, nama, nama_latin, tanggal_tanam, bagian, manfaat_utama, cara_pengolahan, cara_menanam)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [p.nomor, p.nama, p.nama_latin, p.tanggal_tanam, p.bagian, p.manfaat_utama, p.cara_pengolahan, p.cara_menanam],
      );
      await replacePlantCategories(connection, result.insertId, p.kategoriIds);
      await connection.commit();
      res.status(201).json({ message: 'Tanaman berhasil ditambahkan.', id: result.insertId });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    next(error);
  }
}

export async function updatePlant(req, res, next) {
  const input = readPlantInput(req.body);
  if (input.error) return res.status(400).json({ message: input.error });
  try {
    const p = input.value;
    if (!(await validateCategories(p.kategoriIds))) return res.status(400).json({ message: 'Salah satu kategori tidak ditemukan.' });
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [existing] = await connection.execute('SELECT id FROM tanaman WHERE id = ? FOR UPDATE', [req.params.id]);
      if (!existing.length) {
        await connection.rollback();
        return res.status(404).json({ message: 'Tanaman tidak ditemukan.' });
      }
      await connection.execute(
        `UPDATE tanaman SET nomor = ?, nama = ?, nama_latin = ?, tanggal_tanam = ?, bagian = ?,
         manfaat_utama = ?, cara_pengolahan = ?, cara_menanam = ? WHERE id = ?`,
        [p.nomor, p.nama, p.nama_latin, p.tanggal_tanam, p.bagian, p.manfaat_utama, p.cara_pengolahan, p.cara_menanam, req.params.id],
      );
      await replacePlantCategories(connection, req.params.id, p.kategoriIds);
      await connection.commit();
      res.json({ message: 'Perubahan tanaman disimpan.' });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    next(error);
  }
}

export async function deletePlant(req, res, next) {
  try {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [rows] = await connection.execute('SELECT id FROM tanaman WHERE id = ? FOR UPDATE', [req.params.id]);
      if (!rows.length) {
        await connection.rollback();
        return res.status(404).json({ message: 'Tanaman tidak ditemukan.' });
      }
      await connection.execute('DELETE FROM tanaman_favorit WHERE tanaman_id = ?', [req.params.id]);
      await connection.execute('DELETE FROM ulasan_tanaman WHERE tanaman_id = ?', [req.params.id]);
      await connection.execute('DELETE FROM tanaman_kategori WHERE tanaman_id = ?', [req.params.id]);
      await connection.execute('DELETE FROM tanaman WHERE id = ?', [req.params.id]);
      await connection.commit();
      res.json({ message: 'Tanaman berhasil dihapus.' });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    next(error);
  }
}

export async function listReviews(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT r.id, r.rating, r.komentar, u.nama AS nama_pengguna, t.nama AS nama_tanaman
       FROM ulasan_tanaman r JOIN users u ON u.id = r.user_id
       JOIN tanaman t ON t.id = r.tanaman_id ORDER BY r.id DESC LIMIT 150`,
    );
    res.json({ data: rows });
  } catch (error) {
    next(error);
  }
}

export async function deleteReview(req, res, next) {
  try {
    const [result] = await pool.execute('DELETE FROM ulasan_tanaman WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Ulasan tidak ditemukan.' });
    res.json({ message: 'Ulasan dihapus dari katalog.' });
  } catch (error) {
    next(error);
  }
}

export async function listSearches(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT r.id, r.keyword, r.total_hasil, u.nama AS nama_pengguna
       FROM riwayat_pencarian r JOIN users u ON u.id = r.user_id ORDER BY r.id DESC LIMIT 150`,
    );
    res.json({ data: rows });
  } catch (error) {
    next(error);
  }
}
