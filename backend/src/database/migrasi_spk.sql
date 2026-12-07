-- =============================================================
-- Migrasi SPK (Sistem Pendukung Keputusan) — Rekomendasi TOGA
-- Jalankan script ini di MySQL terhadap database db_tanaman_herbal
-- =============================================================

-- 1. Tabel Keluhan / Gejala
CREATE TABLE IF NOT EXISTS keluhan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL UNIQUE COMMENT 'Contoh: Maag & Asam Lambung, Batuk, Demam',
  deskripsi TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Tabel Kriteria SPK
CREATE TABLE IF NOT EXISTS kriteria_spk (
  id INT AUTO_INCREMENT PRIMARY KEY,
  kode VARCHAR(10) NOT NULL UNIQUE COMMENT 'C1, C2, C3, dst',
  nama VARCHAR(100) NOT NULL COMMENT 'Contoh: Khasiat, Kemudahan Tanam',
  bobot DECIMAL(5,4) NOT NULL COMMENT 'Bobot normalisasi (total semua = 1.0)',
  tipe ENUM('benefit', 'cost') NOT NULL DEFAULT 'benefit' COMMENT 'benefit = makin tinggi makin baik, cost = makin rendah makin baik',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. Tabel Nilai Alternatif (Skor tiap tanaman per keluhan per kriteria)
CREATE TABLE IF NOT EXISTS nilai_alternatif (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tanaman_id INT NOT NULL,
  keluhan_id INT NOT NULL,
  kriteria_id INT NOT NULL,
  nilai DECIMAL(5,2) NOT NULL COMMENT 'Skala 1-5',
  UNIQUE KEY uq_alt (tanaman_id, keluhan_id, kriteria_id),
  FOREIGN KEY (tanaman_id) REFERENCES tanaman(id) ON DELETE CASCADE,
  FOREIGN KEY (keluhan_id) REFERENCES keluhan(id) ON DELETE CASCADE,
  FOREIGN KEY (kriteria_id) REFERENCES kriteria_spk(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 4. Tabel Preferensi Pengguna (opsi penyesuaian bobot)
CREATE TABLE IF NOT EXISTS preferensi_pengguna (
  id INT AUTO_INCREMENT PRIMARY KEY,
  label VARCHAR(100) NOT NULL COMMENT 'Contoh: Mudah ditanam di polybag',
  kriteria_id INT NOT NULL COMMENT 'Kriteria yang terpengaruh',
  bobot_tambahan DECIMAL(5,4) NOT NULL DEFAULT 0.0500 COMMENT 'Penambahan bobot jika preferensi dipilih',
  FOREIGN KEY (kriteria_id) REFERENCES kriteria_spk(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- =============================================================
-- Data Seed
-- =============================================================

-- Keluhan
INSERT INTO keluhan (nama, deskripsi) VALUES
('Maag & Asam Lambung', 'Gangguan pencernaan seperti nyeri lambung, mual, dan asam naik'),
('Batuk & Flu', 'Batuk kering/berdahak, pilek, dan gejala influenza'),
('Demam', 'Suhu tubuh tinggi akibat infeksi atau peradangan'),
('Diare', 'Gangguan pencernaan dengan frekuensi BAB meningkat'),
('Hipertensi', 'Tekanan darah tinggi')
ON DUPLICATE KEY UPDATE deskripsi = VALUES(deskripsi);

-- Keluhan demo untuk mencoba alur rekomendasi gula darah.
INSERT INTO keluhan (nama, deskripsi) VALUES
('Gula Darah', 'DATA DEMO SPK: skor tanaman di bawah hanya untuk uji aplikasi, bukan bukti khasiat atau saran terapi.')
ON DUPLICATE KEY UPDATE deskripsi = VALUES(deskripsi);

-- Kriteria SPK
INSERT INTO kriteria_spk (kode, nama, bobot, tipe) VALUES
('C1', 'Khasiat terhadap keluhan', 0.4000, 'benefit'),
('C2', 'Kemudahan menanam', 0.2500, 'benefit'),
('C3', 'Ketersediaan bahan', 0.1500, 'benefit'),
('C4', 'Efek samping', 0.1000, 'cost'),
('C5', 'Kemudahan pengolahan', 0.1000, 'benefit')
ON DUPLICATE KEY UPDATE nama = VALUES(nama), bobot = VALUES(bobot), tipe = VALUES(tipe);

-- Preferensi Pengguna
INSERT INTO preferensi_pengguna (label, kriteria_id, bobot_tambahan)
SELECT 'Ingin yang mudah ditanam di polybag', id, 0.1000 FROM kriteria_spk WHERE kode = 'C2'
AND NOT EXISTS (SELECT 1 FROM preferensi_pengguna WHERE label = 'Ingin yang mudah ditanam di polybag');
INSERT INTO preferensi_pengguna (label, kriteria_id, bobot_tambahan)
SELECT 'Ingin tanpa efek samping', id, 0.1000 FROM kriteria_spk WHERE kode = 'C4'
AND NOT EXISTS (SELECT 1 FROM preferensi_pengguna WHERE label = 'Ingin tanpa efek samping');
INSERT INTO preferensi_pengguna (label, kriteria_id, bobot_tambahan)
SELECT 'Ingin yang mudah diolah / diseduh', id, 0.0800 FROM kriteria_spk WHERE kode = 'C5'
AND NOT EXISTS (SELECT 1 FROM preferensi_pengguna WHERE label = 'Ingin yang mudah diolah / diseduh');

-- Nilai alternatif sengaja dikelola admin. Isi nilai terukur untuk setiap tanaman,
-- keluhan, dan kriteria melalui Dashboard > Data rekomendasi sebelum rekomendasi dipakai.
-- Contoh demo berikut hanya untuk mencoba alur SPK, bukan penilaian khasiat medis.
-- INSERT IGNORE menjaga nilai admin yang sudah ada saat script dijalankan ulang.
INSERT IGNORE INTO nilai_alternatif (tanaman_id, keluhan_id, kriteria_id, nilai)
SELECT t.id, k.id, ks.id, v.nilai
FROM (
  SELECT 'Kunyit' AS nama_tanaman, 'C1' AS kode, 5 AS nilai UNION ALL
  SELECT 'Kunyit', 'C2', 4 UNION ALL
  SELECT 'Kunyit', 'C3', 5 UNION ALL
  SELECT 'Kunyit', 'C4', 2 UNION ALL
  SELECT 'Kunyit', 'C5', 4 UNION ALL
  SELECT 'Ganyong', 'C1', 4 UNION ALL
  SELECT 'Ganyong', 'C2', 3 UNION ALL
  SELECT 'Ganyong', 'C3', 4 UNION ALL
  SELECT 'Ganyong', 'C4', 3 UNION ALL
  SELECT 'Ganyong', 'C5', 4 UNION ALL
  SELECT 'Lempuyang', 'C1', 4 UNION ALL
  SELECT 'Lempuyang', 'C2', 4 UNION ALL
  SELECT 'Lempuyang', 'C3', 3 UNION ALL
  SELECT 'Lempuyang', 'C4', 3 UNION ALL
  SELECT 'Lempuyang', 'C5', 3
) AS v
JOIN tanaman t ON t.nama = v.nama_tanaman
JOIN keluhan k ON k.nama = 'Maag & Asam Lambung'
JOIN kriteria_spk ks ON ks.kode = v.kode;

-- Nilai Gula Darah di bawah adalah angka demo arbitrary, bukan penilaian medis.
INSERT IGNORE INTO nilai_alternatif (tanaman_id, keluhan_id, kriteria_id, nilai)
SELECT t.id, k.id, ks.id, v.nilai
FROM (
  SELECT 'Pare/ Peria' AS nama_tanaman, 'C1' AS kode, 4 AS nilai UNION ALL
  SELECT 'Pare/ Peria', 'C2', 4 UNION ALL
  SELECT 'Pare/ Peria', 'C3', 4 UNION ALL
  SELECT 'Pare/ Peria', 'C4', 3 UNION ALL
  SELECT 'Pare/ Peria', 'C5', 4 UNION ALL
  SELECT 'Sambiloto (Raja Pahit)', 'C1', 4 UNION ALL
  SELECT 'Sambiloto (Raja Pahit)', 'C2', 3 UNION ALL
  SELECT 'Sambiloto (Raja Pahit)', 'C3', 3 UNION ALL
  SELECT 'Sambiloto (Raja Pahit)', 'C4', 4 UNION ALL
  SELECT 'Sambiloto (Raja Pahit)', 'C5', 3 UNION ALL
  SELECT 'Brotowali', 'C1', 3 UNION ALL
  SELECT 'Brotowali', 'C2', 3 UNION ALL
  SELECT 'Brotowali', 'C3', 3 UNION ALL
  SELECT 'Brotowali', 'C4', 3 UNION ALL
  SELECT 'Brotowali', 'C5', 3 UNION ALL
  SELECT 'Insulin', 'C1', 3 UNION ALL
  SELECT 'Insulin', 'C2', 4 UNION ALL
  SELECT 'Insulin', 'C3', 3 UNION ALL
  SELECT 'Insulin', 'C4', 3 UNION ALL
  SELECT 'Insulin', 'C5', 4
) AS v
JOIN tanaman t ON t.nama = v.nama_tanaman
JOIN keluhan k ON k.nama = 'Gula Darah'
JOIN kriteria_spk ks ON ks.kode = v.kode;
