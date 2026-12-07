import { pool } from '../config/db.js';

export async function attachCategories(plants) {
  if (!plants.length) return plants;
  const ids = plants.map((plant) => plant.id);
  const placeholders = ids.map(() => '?').join(',');
  const [rows] = await pool.execute(
    `SELECT tk.tanaman_id, k.id, k.nama, k.color
     FROM tanaman_kategori tk JOIN kategori k ON k.id = tk.kategori_id
     WHERE tk.tanaman_id IN (${placeholders}) ORDER BY k.nama`,
    ids,
  );
  const categories = new Map(ids.map((id) => [String(id), []]));
  for (const row of rows) categories.get(String(row.tanaman_id))?.push({ id: row.id, nama: row.nama, color: row.color });
  return plants.map((plant) => ({ ...plant, kategori: categories.get(String(plant.id)) || [] }));
}
