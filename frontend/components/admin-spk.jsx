'use client';

import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import { Button } from './ui/button';

const resources = [
  { id: 'keluhan', label: 'Keluhan', fields: [['nama', 'Nama'], ['deskripsi', 'Deskripsi']] },
  { id: 'kriteria', label: 'Kriteria', fields: [['kode', 'Kode'], ['nama', 'Nama'], ['bobot', 'Bobot'], ['tipe', 'Tipe benefit/cost']] },
  { id: 'preferensi', label: 'Preferensi', fields: [['label', 'Label'], ['kriteria_id', 'ID kriteria'], ['bobot_tambahan', 'Bobot tambahan']] },
];
const inputClass = 'h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-emerald-700';

export default function AdminSpk() {
  const [active, setActive] = useState('keluhan');
  const [data, setData] = useState({ keluhan: [], kriteria: [], preferensi: [], 'nilai-alternatif': [] });
  const [plants, setPlants] = useState([]);
  const [form, setForm] = useState({});
  const [error, setError] = useState('');

  async function refresh(resource = active) {
    const [result] = await Promise.all([api(`/admin/${resource}`)]);
    setData((current) => ({ ...current, [resource]: result.data }));
  }

  useEffect(() => {
    Promise.all([
      ...resources.map(({ id }) => api(`/admin/${id}`)),
      api('/admin/nilai-alternatif'),
      api('/admin/spk-options'),
    ]).then(([keluhan, kriteria, preferensi, nilai, options]) => {
      setData({ keluhan: keluhan.data, kriteria: kriteria.data, preferensi: preferensi.data, 'nilai-alternatif': nilai.data });
      setPlants(options.data.tanaman);
    }).catch((err) => setError(err.message));
  }, []);

  function fieldsFor(resource) {
    return resource === 'nilai-alternatif'
      ? [['tanaman_id', 'Tanaman'], ['keluhan_id', 'Keluhan'], ['kriteria_id', 'Kriteria'], ['nilai', 'Nilai 1-5']]
      : resources.find((item) => item.id === resource)?.fields || [];
  }

  async function save(event) {
    event.preventDefault();
    setError('');
    try {
      const payload = Object.fromEntries(fieldsFor(active).map(([key]) => [key, form[key]]));
      await api(`/admin/${active}`, { method: 'POST', body: JSON.stringify(payload) });
      setForm({});
      await refresh(active);
    } catch (err) { setError(err.message); }
  }

  async function edit(resource, item) {
    const fields = fieldsFor(resource);
    const updated = { ...item };
    for (const [key, label] of fields) {
      const value = window.prompt(`${label}:`, String(item[key] ?? ''));
      if (value === null) return;
      updated[key] = ['bobot', 'bobot_tambahan', 'nilai', 'tanaman_id', 'keluhan_id', 'kriteria_id'].includes(key) ? Number(value) : value;
    }
    try {
      await api(`/admin/${resource}/${item.id}`, { method: 'PUT', body: JSON.stringify(updated) });
      await refresh(resource);
    } catch (err) { setError(err.message); }
  }

  async function remove(resource, item) {
    if (!window.confirm('Hapus data ini?')) return;
    try {
      await api(`/admin/${resource}/${item.id}`, { method: 'DELETE' });
      await refresh(resource);
    } catch (err) { setError(err.message); }
  }

  const current = data[active] || [];
  const fields = fieldsFor(active);
  return <div className="p-4 sm:p-6">
    <p className="text-sm text-slate-500">Kelola data pemeringkatan SAW dan TOPSIS.</p>
    <div className="mt-4 flex flex-wrap gap-2">
      {[...resources.map(({ id, label }) => ({ id, label })), { id: 'nilai-alternatif', label: 'Nilai alternatif' }].map(({ id, label }) => <button key={id} onClick={() => { setActive(id); setForm({}); setError(''); }} className={`rounded-xl px-3 py-2 text-xs font-semibold ${active === id ? 'bg-emerald-900 text-white' : 'bg-slate-100 text-slate-600'}`}>{label}</button>)}
    </div>
    {error && <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
    <form onSubmit={save} className="mt-5 grid gap-2 rounded-2xl bg-[#f7f9f4] p-4 sm:grid-cols-2 lg:grid-cols-4">
      {fields.map(([key, label]) => <label key={key} className="text-xs font-semibold text-slate-600">{label}
        {active === 'nilai-alternatif' && key === 'tanaman_id' ? <select required value={form[key] || ''} onChange={(event) => setForm({ ...form, [key]: event.target.value })} className={`${inputClass} mt-1 w-full`}><option value="">Pilih tanaman</option>{plants.map((plant) => <option key={plant.id} value={plant.id}>{plant.nama}</option>)}</select>
          : active === 'nilai-alternatif' && key === 'keluhan_id' ? <select required value={form[key] || ''} onChange={(event) => setForm({ ...form, [key]: event.target.value })} className={`${inputClass} mt-1 w-full`}><option value="">Pilih keluhan</option>{data.keluhan.map((item) => <option key={item.id} value={item.id}>{item.nama}</option>)}</select>
            : active === 'nilai-alternatif' && key === 'kriteria_id' || active === 'preferensi' && key === 'kriteria_id' ? <select required value={form[key] || ''} onChange={(event) => setForm({ ...form, [key]: event.target.value })} className={`${inputClass} mt-1 w-full`}><option value="">Pilih kriteria</option>{data.kriteria.map((item) => <option key={item.id} value={item.id}>{item.kode} · {item.nama}</option>)}</select>
              : active === 'kriteria' && key === 'tipe' ? <select required value={form[key] || 'benefit'} onChange={(event) => setForm({ ...form, [key]: event.target.value })} className={`${inputClass} mt-1 w-full`}><option value="benefit">Benefit</option><option value="cost">Cost</option></select>
                : <input required value={form[key] || ''} type={['bobot', 'bobot_tambahan', 'nilai'].includes(key) ? 'number' : 'text'} step="any" min={key === 'nilai' ? 1 : undefined} max={key === 'nilai' ? 5 : undefined} onChange={(event) => setForm({ ...form, [key]: event.target.value })} className={`${inputClass} mt-1 w-full`} />}
      </label>)}
      <div className="flex items-end"><Button type="submit" size="sm"><Plus size={15} /> Simpan</Button></div>
    </form>
    <div className="mt-4 space-y-2">
      {current.map((item) => <article key={item.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-100 px-4 py-3">
        <span className="min-w-0 flex-1 text-sm font-medium text-slate-700">{active === 'nilai-alternatif' ? `${item.nama_tanaman} · ${item.nama_keluhan} · ${item.kode}: ${item.nilai}` : active === 'kriteria' ? `${item.kode} · ${item.nama} · bobot ${item.bobot} · ${item.tipe}` : active === 'preferensi' ? `${item.label} · ${item.bobot_tambahan}` : item.nama}</span>
        <button title="Edit" onClick={() => edit(active, item)} className="rounded-lg p-2 text-slate-500 hover:bg-emerald-50 hover:text-emerald-800"><Pencil size={15} /></button>
        <button title="Hapus" onClick={() => remove(active, item)} className="rounded-lg p-2 text-rose-500 hover:bg-rose-50"><Trash2 size={15} /></button>
      </article>)}
      {!current.length && <p className="py-8 text-center text-sm text-slate-500">Belum ada data.</p>}
    </div>
  </div>;
}
