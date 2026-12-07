import { pool } from '../config/db.js';
import { hitungSAW, hitungTOPSIS, sesuaikanBobot } from '../utils/spk.js';

/**
 * GET — Ambil semua data keluhan
 */
export async function getKeluhan(req, res, next) {
  try {
    const [rows] = await pool.execute('SELECT id, nama, deskripsi FROM keluhan ORDER BY nama ASC');
    res.json({ data: rows });
  } catch (error) {
    next(error);
  }
}

/**
 * GET — Ambil semua preferensi pengguna
 */
export async function getPreferensi(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT pp.id, pp.label, pp.kriteria_id, pp.bobot_tambahan,
              ks.kode AS kode_kriteria
       FROM preferensi_pengguna pp
       LEFT JOIN kriteria_spk ks ON ks.id = pp.kriteria_id
       ORDER BY pp.label ASC`,
    );
    res.json({ data: rows });
  } catch (error) {
    next(error);
  }
}

/**
 * POST — Hitung rekomendasi tanaman berdasarkan keluhan dan preferensi
 * Body: { keluhan_id: Number, preferensi_ids: Number[], metode: "saw"|"topsis" }
 */
export async function hitungRekomendasi(req, res, next) {
  try {
    const body = req.body || {};
    const keluhanId = Number(body.keluhan_id);
    const metode = String(body.metode || 'saw').toLowerCase();
    const preferensiIds = Array.isArray(body.preferensi_ids)
      ? body.preferensi_ids.map(Number).filter((id) => Number.isInteger(id) && id > 0)
      : [];

    // Validasi metode
    if (metode !== 'saw' && metode !== 'topsis') {
      return res.status(400).json({ message: 'Metode harus "saw" atau "topsis".' });
    }

    // Langkah 1: Validasi keluhan
    if (!Number.isInteger(keluhanId) || keluhanId <= 0) {
      return res.status(400).json({ message: 'Keluhan wajib dipilih.' });
    }
    const [keluhanRows] = await pool.execute('SELECT id, nama FROM keluhan WHERE id = ? LIMIT 1', [keluhanId]);
    if (!keluhanRows.length) {
      return res.status(404).json({ message: 'Keluhan tidak ditemukan.' });
    }
    const keluhan = keluhanRows[0];

    // Langkah 2: Ambil semua kriteria SPK
    const [kriteriaRows] = await pool.execute('SELECT id, kode, nama, bobot, tipe FROM kriteria_spk ORDER BY kode ASC');
    if (!kriteriaRows.length) {
      return res.status(400).json({ message: 'Belum ada kriteria SPK yang dikonfigurasi.' });
    }

    // Langkah 3: Sesuaikan bobot jika ada preferensi
    let kriteria = kriteriaRows;
    if (preferensiIds.length) {
      const [prefRows] = await pool.execute(
        `SELECT id, kriteria_id, bobot_tambahan FROM preferensi_pengguna
         WHERE id IN (${preferensiIds.map(() => '?').join(',')})`,
        preferensiIds,
      );
      kriteria = sesuaikanBobot(kriteriaRows, prefRows);
    }

    // Langkah 4: Ambil semua nilai alternatif untuk keluhan ini
    const [nilaiRows] = await pool.execute(
      `SELECT na.tanaman_id, na.kriteria_id, na.nilai, ks.kode
       FROM nilai_alternatif na
       JOIN kriteria_spk ks ON ks.id = na.kriteria_id
       WHERE na.keluhan_id = ?`,
      [keluhanId],
    );

    if (!nilaiRows.length) {
      return res.json({ data: [], metode, keluhan: keluhan.nama });
    }

    // Kelompokkan nilai per tanaman
    const nilaiPerTanaman = {};
    for (const row of nilaiRows) {
      if (!nilaiPerTanaman[row.tanaman_id]) {
        nilaiPerTanaman[row.tanaman_id] = {};
      }
      nilaiPerTanaman[row.tanaman_id][row.kode] = Number(row.nilai);
    }

    // Langkah 5: Hanya sertakan tanaman yang punya nilai untuk SEMUA kriteria
    const kodeKriteria = kriteria.map((k) => k.kode);
    const alternatif = [];
    for (const [tanamanId, nilai] of Object.entries(nilaiPerTanaman)) {
      const punyaSemua = kodeKriteria.every((kode) => nilai[kode] !== undefined && nilai[kode] !== null);
      if (punyaSemua) {
        alternatif.push({ tanaman_id: Number(tanamanId), nilai });
      }
    }

    if (!alternatif.length) {
      return res.json({ data: [], metode, keluhan: keluhan.nama });
    }

    // Langkah 6: Jalankan algoritma SAW atau TOPSIS
    const hasilSkor = metode === 'topsis' ? hitungTOPSIS(alternatif, kriteria) : hitungSAW(alternatif, kriteria);

    // Langkah 7: Gabungkan dengan data tanaman
    const tanamanIds = hasilSkor.map((h) => h.tanaman_id);
    const [tanamanRows] = await pool.execute(
      `SELECT id, nama, nama_latin, NULL AS gambar, manfaat_utama, bagian
       FROM tanaman WHERE id IN (${tanamanIds.map(() => '?').join(',')})`,
      tanamanIds,
    );

    // Buat map tanaman untuk lookup cepat
    const tanamanMap = {};
    for (const t of tanamanRows) {
      tanamanMap[t.id] = t;
    }

    // Langkah 8: Susun response
    const data = hasilSkor.map((item, index) => {
      const tanaman = tanamanMap[item.tanaman_id] || {};
      return {
        ranking: index + 1,
        tanaman_id: item.tanaman_id,
        nama: tanaman.nama || null,
        nama_latin: tanaman.nama_latin || null,
        gambar: tanaman.gambar || null,
        manfaat_utama: tanaman.manfaat_utama || null,
        skor: item.skor,
        detail_nilai: nilaiPerTanaman[item.tanaman_id] || {},
      };
    });

    res.json({ data, metode, keluhan: keluhan.nama });
  } catch (error) {
    next(error);
  }
}
