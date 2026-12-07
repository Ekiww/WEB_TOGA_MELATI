/**
 * Utilitas perhitungan SPK (Sistem Pendukung Keputusan)
 * Berisi implementasi algoritma SAW dan TOPSIS untuk rekomendasi tanaman TOGA.
 */

/**
 * SAW (Simple Additive Weighting)
 * @param {Array} alternatif - [{tanaman_id, nilai: {C1: 4, C2: 3, ...}}]
 * @param {Array} kriteria   - [{kode: 'C1', bobot: 0.4, tipe: 'benefit'|'cost'}]
 * @returns {Array} [{tanaman_id, skor}] diurutkan menurun berdasarkan skor
 *
 * Langkah:
 * 1. Cari max per kriteria (untuk benefit) dan min per kriteria (untuk cost)
 * 2. Normalisasi: benefit → x/max, cost → min/x
 * 3. Jumlah berbobot: V_i = Σ(w_j × r_ij)
 */
export function hitungSAW(alternatif, kriteria) {
  // Tangani kasus kosong atau alternatif tunggal
  if (!alternatif.length || !kriteria.length) return [];

  // Langkah 1: Cari nilai max dan min per kriteria
  const maxPerKriteria = {};
  const minPerKriteria = {};
  for (const krit of kriteria) {
    const nilaiSemua = alternatif.map((a) => Number(a.nilai[krit.kode]) || 0);
    maxPerKriteria[krit.kode] = Math.max(...nilaiSemua);
    minPerKriteria[krit.kode] = Math.min(...nilaiSemua);
  }

  // Langkah 2 & 3: Normalisasi lalu hitung jumlah berbobot
  const hasil = alternatif.map((alt) => {
    let skor = 0;
    for (const krit of kriteria) {
      const nilaiMentah = Number(alt.nilai[krit.kode]) || 0;
      let nilaiNormal = 0;

      if (krit.tipe === 'benefit') {
        // Benefit: semakin besar semakin baik → x / max
        nilaiNormal = maxPerKriteria[krit.kode] !== 0 ? nilaiMentah / maxPerKriteria[krit.kode] : 0;
      } else {
        // Cost: semakin kecil semakin baik → min / x
        nilaiNormal = nilaiMentah > 0 ? minPerKriteria[krit.kode] / nilaiMentah : 0;
      }

      skor += krit.bobot * nilaiNormal;
    }
    return { tanaman_id: alt.tanaman_id, skor: Math.round(skor * 10000) / 10000 };
  });

  // Urutkan menurun berdasarkan skor
  hasil.sort((a, b) => b.skor - a.skor);
  return hasil;
}

/**
 * TOPSIS (Technique for Order Preference by Similarity to Ideal Solution)
 * @param {Array} alternatif - [{tanaman_id, nilai: {C1: 4, C2: 3, ...}}]
 * @param {Array} kriteria   - [{kode: 'C1', bobot: 0.4, tipe: 'benefit'|'cost'}]
 * @returns {Array} [{tanaman_id, skor}] diurutkan menurun berdasarkan skor
 *
 * Langkah:
 * 1. Normalisasi vektor: r_ij = x_ij / sqrt(Σ x_ij²)
 * 2. Pembobotan: y_ij = w_j × r_ij
 * 3. Solusi ideal positif (A+) dan negatif (A-)
 * 4. Jarak D+ dan D-
 * 5. Skor preferensi: V_i = D- / (D+ + D-)
 */
export function hitungTOPSIS(alternatif, kriteria) {
  // Tangani kasus kosong atau alternatif tunggal
  if (!alternatif.length || !kriteria.length) return [];

  // Langkah 1: Normalisasi vektor — hitung pembagi (akar jumlah kuadrat) per kriteria
  const pembagi = {};
  for (const krit of kriteria) {
    const jumlahKuadrat = alternatif.reduce((sum, a) => {
      const val = Number(a.nilai[krit.kode]) || 0;
      return sum + val * val;
    }, 0);
    pembagi[krit.kode] = Math.sqrt(jumlahKuadrat);
  }

  // Normalisasi setiap nilai alternatif
  const normalisasi = alternatif.map((alt) => {
    const nilaiNorm = {};
    for (const krit of kriteria) {
      const nilaiMentah = Number(alt.nilai[krit.kode]) || 0;
      nilaiNorm[krit.kode] = pembagi[krit.kode] !== 0 ? nilaiMentah / pembagi[krit.kode] : 0;
    }
    return { tanaman_id: alt.tanaman_id, nilai: nilaiNorm };
  });

  // Langkah 2: Pembobotan — y_ij = w_j × r_ij
  const terbobot = normalisasi.map((alt) => {
    const nilaiBobot = {};
    for (const krit of kriteria) {
      nilaiBobot[krit.kode] = krit.bobot * alt.nilai[krit.kode];
    }
    return { tanaman_id: alt.tanaman_id, nilai: nilaiBobot };
  });

  // Langkah 3: Tentukan solusi ideal positif (A+) dan negatif (A-)
  const idealPositif = {};
  const idealNegatif = {};
  for (const krit of kriteria) {
    const nilaiSemua = terbobot.map((a) => a.nilai[krit.kode]);
    if (krit.tipe === 'benefit') {
      idealPositif[krit.kode] = Math.max(...nilaiSemua);
      idealNegatif[krit.kode] = Math.min(...nilaiSemua);
    } else {
      // Cost: ideal positif adalah nilai terkecil, ideal negatif adalah terbesar
      idealPositif[krit.kode] = Math.min(...nilaiSemua);
      idealNegatif[krit.kode] = Math.max(...nilaiSemua);
    }
  }

  // Langkah 4 & 5: Hitung jarak D+ dan D-, lalu skor preferensi
  const hasil = terbobot.map((alt) => {
    let jarakPositif = 0;
    let jarakNegatif = 0;
    for (const krit of kriteria) {
      jarakPositif += (alt.nilai[krit.kode] - idealPositif[krit.kode]) ** 2;
      jarakNegatif += (alt.nilai[krit.kode] - idealNegatif[krit.kode]) ** 2;
    }
    jarakPositif = Math.sqrt(jarakPositif);
    jarakNegatif = Math.sqrt(jarakNegatif);

    // V_i = D- / (D+ + D-)
    const totalJarak = jarakPositif + jarakNegatif;
    const skor = totalJarak !== 0 ? jarakNegatif / totalJarak : 0;

    return { tanaman_id: alt.tanaman_id, skor: Math.round(skor * 10000) / 10000 };
  });

  // Urutkan menurun berdasarkan skor
  hasil.sort((a, b) => b.skor - a.skor);
  return hasil;
}

/**
 * Sesuaikan bobot kriteria berdasarkan preferensi pengguna
 * @param {Array} kriteria - kriteria dasar dengan bobot [{kode, bobot, tipe, id, ...}]
 * @param {Array} preferensiTerpilih - [{kriteria_id, bobot_tambahan}]
 * @returns {Array} kriteria baru dengan bobot yang disesuaikan dan dinormalisasi ulang
 */
export function sesuaikanBobot(kriteria, preferensiTerpilih) {
  // Jika tidak ada preferensi, kembalikan kriteria apa adanya
  if (!preferensiTerpilih || !preferensiTerpilih.length) return kriteria;

  // Buat map bobot tambahan per kriteria_id
  const mapTambahan = {};
  for (const pref of preferensiTerpilih) {
    const id = pref.kriteria_id;
    // Akumulasikan jika ada beberapa preferensi yang merujuk ke kriteria yang sama
    mapTambahan[id] = (mapTambahan[id] || 0) + (pref.bobot_tambahan || 0);
  }

  // Tambahkan bobot tambahan ke bobot dasar
  const kriteriaBaru = kriteria.map((krit) => ({
    ...krit,
    bobot: krit.bobot + (mapTambahan[krit.id] || 0),
  }));

  // Normalisasi ulang agar total bobot = 1
  const totalBobot = kriteriaBaru.reduce((sum, k) => sum + k.bobot, 0);
  if (totalBobot > 0) {
    for (const krit of kriteriaBaru) {
      krit.bobot = Math.round((krit.bobot / totalBobot) * 10000) / 10000;
    }
  }

  return kriteriaBaru;
}
