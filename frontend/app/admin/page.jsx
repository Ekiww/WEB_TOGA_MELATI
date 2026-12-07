'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Activity, BarChart3, Check, Leaf, MessageSquare, Plus, Search, ShieldCheck, Sprout, Trash2, X, Sparkles } from 'lucide-react';
import { api, getSession } from '../../lib/api';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../../components/ui/dialog';
import AdminSpk from '../../components/admin-spk';

const emptyForm = { nomor: '', nama: '', nama_latin: '', tanggal_tanam: '', bagian: '', manfaat_utama: '', cara_pengolahan: '', cara_menanam: '', kategori_ids: [] };
const tabs = [
  { id: 'tanaman', label: 'Tanaman', icon: Leaf },
  { id: 'ulasan', label: 'Ulasan warga', icon: MessageSquare },
  { id: 'pencarian', label: 'Log pencarian', icon: Search },
  { id: 'spk', label: 'Data rekomendasi', icon: Sparkles },
];

export default function AdminPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [tab, setTab] = useState('tanaman');
  const [summary, setSummary] = useState(null);
  const [plants, setPlants] = useState([]);
  const [categories, setCategories] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [searches, setSearches] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const session = getSession();
    if (!session?.token) { router.replace('/login'); return; }
    if (session.user?.role !== 'admin') { setError('Akun ini tidak memiliki akses admin.'); setLoading(false); return; }
    setAuthorized(true);
    Promise.all([api('/admin/ringkasan'), api('/kategori')]).then(([stats, cats]) => {
      setSummary(stats.data);
      setCategories(cats.data);
    }).catch((requestError) => setError(requestError.message)).finally(() => setLoading(false));
  }, [router]);

  useEffect(() => {
    if (!authorized) return;
    if (tab === 'tanaman') api(`/tanaman?page=${page}&limit=10`).then((result) => { setPlants(result.data); setPagination(result.pagination); }).catch((requestError) => setError(requestError.message));
    if (tab === 'ulasan') api('/admin/ulasan').then((result) => setReviews(result.data)).catch((requestError) => setError(requestError.message));
    if (tab === 'pencarian') api('/admin/pencarian').then((result) => setSearches(result.data)).catch((requestError) => setError(requestError.message));
  }, [authorized, tab, page]);

  function editPlant(plant) {
    setForm({ ...emptyForm, ...plant, tanggal_tanam: plant.tanggal_tanam ? String(plant.tanggal_tanam).slice(0, 10) : '', kategori_ids: (plant.kategori || []).map((item) => item.id) });
    setOpen(true);
    setError('');
  }
  function newPlant() { setForm(emptyForm); setOpen(true); setError(''); }
  function toggleCategory(id) {
    setForm((current) => ({ ...current, kategori_ids: current.kategori_ids.includes(id) ? current.kategori_ids.filter((value) => value !== id) : [...current.kategori_ids, id] }));
  }

  async function savePlant(event) {
    event.preventDefault();
    setBusy(true); setError(''); setNotice('');
    try {
      const editing = Boolean(form.id);
      await api(editing ? `/admin/tanaman/${form.id}` : '/admin/tanaman', { method: editing ? 'PUT' : 'POST', body: JSON.stringify(form) });
      setOpen(false); setNotice(editing ? 'Perubahan tanaman berhasil disimpan.' : 'Tanaman berhasil ditambahkan.');
      const [result, stats] = await Promise.all([api(`/tanaman?page=${page}&limit=10`), api('/admin/ringkasan')]);
      setPlants(result.data); setPagination(result.pagination); setSummary(stats.data);
    } catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  }

  async function deletePlant(plant) {
    if (!window.confirm(`Hapus ${plant.nama}? Ulasan dan favorit yang terkait juga akan dihapus.`)) return;
    try {
      await api(`/admin/tanaman/${plant.id}`, { method: 'DELETE' });
      const [result, stats] = await Promise.all([api(`/tanaman?page=${page}&limit=10`), api('/admin/ringkasan')]);
      setPlants(result.data); setPagination(result.pagination); setSummary(stats.data); setNotice('Tanaman berhasil dihapus.');
    } catch (requestError) { setError(requestError.message); }
  }

  async function deleteReview(review) {
    if (!window.confirm(`Hapus ulasan dari ${review.nama_pengguna}?`)) return;
    try {
      await api(`/admin/ulasan/${review.id}`, { method: 'DELETE' });
      setReviews((current) => current.filter((item) => item.id !== review.id));
      const stats = await api('/admin/ringkasan');
      setSummary(stats.data);
      setNotice('Ulasan berhasil dimoderasi.');
    } catch (requestError) { setError(requestError.message); }
  }

  if (loading) return <div className="mx-auto max-w-7xl px-5 py-20 text-slate-500">Memuat dashboard...</div>;
  if (!authorized) return <div className="mx-auto max-w-7xl px-5 py-20"><p className="text-slate-700">{error || 'Memeriksa akses...'}</p><Link href="/" className="mt-4 inline-flex text-sm font-semibold text-emerald-800">Kembali ke beranda</Link></div>;

  const statCards = [
    { label: 'Tanaman terdata', value: summary?.total_tanaman ?? '—', icon: Leaf },
    { label: 'Kategori khasiat', value: summary?.total_kategori ?? '—', icon: Sprout },
    { label: 'Ulasan warga', value: summary?.total_ulasan ?? '—', icon: MessageSquare },
    { label: 'Pencarian tercatat', value: summary?.total_pencarian ?? '—', icon: Search },
  ];

  return (
    <div className="mx-auto max-w-7xl px-5 py-9 lg:px-8 lg:py-12">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.16em] text-emerald-700"><ShieldCheck size={15} /> Area pengurus kebun</div>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-emerald-950 sm:text-4xl">Dashboard admin</h1>
          <p className="mt-2 text-sm text-slate-500">Kelola katalog dan pantau aktivitas warga.</p>
        </div>
        <Link href="/tanaman" className="text-sm font-semibold text-emerald-800 hover:text-emerald-950">Lihat katalog publik ↗</Link>
      </div>

      {error && <div className="mt-5 flex items-center justify-between rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700"><span>{error}</span><button aria-label="Tutup pesan" onClick={() => setError('')}><X size={16} /></button></div>}
      {notice && <div className="mt-5 flex items-center justify-between rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800"><span>{notice}</span><button aria-label="Tutup pesan" onClick={() => setNotice('')}><X size={16} /></button></div>}

      <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map(({ label, value, icon: Icon }) => <article key={label} className="admin-kpi group relative isolate overflow-hidden rounded-[24px] border border-emerald-950/[0.06] bg-gradient-to-br from-white via-white to-[#f1f6ec] p-5 shadow-[0_8px_28px_rgba(28,66,41,.045)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(28,66,41,.09)]">
          <div className="relative z-10 flex items-start justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100/80 text-emerald-800 shadow-sm ring-1 ring-white"><Icon size={19} /></span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-800"><Activity size={12} /> Data saat ini</span>
          </div>
          <p className="relative z-10 mt-5 text-3xl font-bold tracking-tight text-emerald-950">{value}</p>
          <p className="relative z-10 mt-1 text-xs font-medium text-slate-500">{label}</p>
          <span aria-hidden="true" className="admin-kpi-orbit absolute -bottom-10 -right-4 h-28 w-28 rounded-full border border-emerald-900/[0.06] transition duration-500 group-hover:scale-125" />
        </article>)}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="rounded-3xl border border-emerald-950/[0.07] bg-white p-5">
          <div className="flex items-center gap-2"><BarChart3 size={17} className="text-emerald-700" /><h2 className="font-bold text-emerald-950">Kategori terpopuler</h2></div>
          <div className="mt-4 space-y-3">{summary?.kategori_terpopuler?.map((item, index) => <div key={item.id} className="flex items-center gap-3"><span className="w-5 text-xs text-slate-400">0{index + 1}</span><Badge color={item.color}>{item.nama}</Badge><span className="ml-auto text-xs text-slate-500">{item.total_tanaman} tanaman</span></div>)}</div>
        </section>
        <section className="rounded-3xl border border-emerald-950/[0.07] bg-white p-5">
          <div className="flex items-center gap-2"><Search size={17} className="text-emerald-700" /><h2 className="font-bold text-emerald-950">Pencarian terbanyak</h2></div>
          <div className="mt-4 space-y-3">{summary?.pencarian_terbanyak?.length ? summary.pencarian_terbanyak.map((item, index) => <div key={item.keyword} className="flex items-center gap-3"><span className="w-5 text-xs text-slate-400">0{index + 1}</span><span className="text-sm font-semibold text-slate-700">{item.keyword}</span><span className="ml-auto text-xs text-slate-500">{item.total_pencarian} kali</span></div>) : <p className="text-sm text-slate-500">Belum ada pencarian warga.</p>}</div>
        </section>
      </div>

      <section className="mt-7 overflow-hidden rounded-3xl border border-emerald-950/[0.07] bg-white">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:px-6">
          <div className="flex gap-1 overflow-x-auto">{tabs.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => { setTab(id); setPage(1); setError(''); }} className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${tab === id ? 'bg-emerald-900 text-white' : 'text-slate-500 hover:bg-emerald-50 hover:text-emerald-900'}`}><Icon size={15} />{label}</button>)}</div>
          {tab === 'tanaman' && <Button size="sm" onClick={newPlant}><Plus size={16} /> Tambah tanaman</Button>}
        </div>

        {tab === 'tanaman' && <div className="p-3 sm:p-5"><div className="space-y-1">
          {plants.map((plant) => <article key={plant.id} className="flex flex-col justify-between gap-3 rounded-2xl px-4 py-4 transition odd:bg-white even:bg-[#f7f9f4] hover:bg-emerald-50/70 sm:flex-row sm:items-center">
            <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><Link href={`/tanaman/${plant.id}`} className="font-bold text-emerald-950 hover:text-emerald-700">{plant.nama}</Link><Badge className="gap-1 border-emerald-100 bg-emerald-50 text-[10px] text-emerald-800"><Check size={11} /> Terdaftar</Badge></div><p className="mt-1 truncate text-xs italic text-slate-500">{plant.nama_latin || 'Nama latin belum dicatat'}</p><div className="mt-2 flex flex-wrap gap-1.5">{(plant.kategori || []).map((item) => <Badge key={item.id} color={item.color}>{item.nama}</Badge>)}</div></div>
            <div className="flex shrink-0 gap-2"><Button variant="secondary" size="sm" onClick={() => editPlant(plant)}>Edit</Button><Button variant="danger" size="sm" onClick={() => deletePlant(plant)}><Trash2 size={14} /> Hapus</Button></div>
          </article>)}
          {!plants.length && <p className="py-10 text-center text-sm text-slate-500">Belum ada tanaman di halaman ini.</p>}
        </div><div className="mt-4 flex items-center justify-center gap-3 px-3 py-4"><button disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="rounded-full px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-emerald-50 disabled:opacity-40">Sebelumnya</button><span className="text-xs text-slate-500">{pagination.total} data · halaman {page} / {pagination.totalPages}</span><button disabled={page >= pagination.totalPages} onClick={() => setPage((value) => value + 1)} className="rounded-full px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-emerald-50 disabled:opacity-40">Berikutnya</button></div></div>}

        {tab === 'ulasan' && <div className="p-3 sm:p-5"><div className="space-y-1">
          {reviews.map((review) => <article key={review.id} className="flex flex-col justify-between gap-3 rounded-2xl px-4 py-4 transition odd:bg-white even:bg-[#f7f9f4] hover:bg-emerald-50/70 sm:flex-row sm:items-center"><div><div className="flex flex-wrap items-center gap-2"><p className="font-bold text-slate-800">{review.nama_pengguna} <span className="font-normal text-slate-400">· {review.nama_tanaman}</span></p><Badge className="border-emerald-100 bg-emerald-50 text-[10px] text-emerald-800">Tampil di katalog</Badge></div><div className="mt-1 flex items-center gap-2"><span className="text-amber-500">{'★'.repeat(review.rating)}<span className="text-slate-200">{'★'.repeat(5 - review.rating)}</span></span><span className="text-xs text-slate-500">{review.rating}/5</span></div><p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">{review.komentar}</p></div><Button variant="danger" size="sm" onClick={() => deleteReview(review)}><Trash2 size={14} /> Hapus</Button></article>)}
          {!reviews.length && <p className="py-10 text-center text-sm text-slate-500">Belum ada ulasan untuk dimoderasi.</p>}
        </div></div>}

        {tab === 'pencarian' && <div className="overflow-x-auto p-4 sm:p-6"><table className="w-full min-w-[540px] border-separate border-spacing-y-1 text-left text-sm">
          <thead><tr className="text-[10px] uppercase tracking-[.12em] text-slate-400"><th className="px-4 pb-2 font-bold">Kata kunci</th><th className="px-4 pb-2 font-bold">Pengguna</th><th className="px-4 pb-2 font-bold">Hasil ditemukan</th></tr></thead>
          <tbody>{searches.map((item) => <tr key={item.id} className="transition odd:bg-white even:bg-[#f7f9f4] hover:bg-emerald-50/70"><td className="rounded-l-xl px-4 py-3.5 font-semibold text-slate-800">{item.keyword}</td><td className="px-4 py-3.5 text-slate-500">{item.nama_pengguna}</td><td className="rounded-r-xl px-4 py-3.5 text-slate-500">{item.total_hasil}</td></tr>)}</tbody>
        </table>{!searches.length && <p className="py-10 text-center text-sm text-slate-500">Belum ada log pencarian.</p>}</div>}

        {tab === 'spk' && <AdminSpk />}
      </section>

      <Dialog open={open} onOpenChange={setOpen}><DialogContent className="w-[min(94vw,760px)] p-0"><div className="border-b border-slate-100 px-6 py-5"><p className="text-xs font-bold uppercase tracking-[.16em] text-emerald-700">Katalog tanaman</p><DialogTitle className="mt-1 text-xl font-bold text-emerald-950">{form.id ? 'Edit informasi tanaman' : 'Tambah tanaman'}</DialogTitle><DialogDescription className="sr-only">Form untuk menambah atau mengubah informasi tanaman dan kategori khasiat.</DialogDescription></div><form onSubmit={savePlant} className="max-h-[75vh] space-y-4 overflow-y-auto px-6 py-5"><div className="grid gap-4 sm:grid-cols-2">{[['nomor', 'Nomor koleksi'], ['nama', 'Nama tanaman'], ['nama_latin', 'Nama latin'], ['tanggal_tanam', 'Tanggal tanam'], ['bagian', 'Bagian dimanfaatkan']].map(([key, label]) => <label key={key} className="text-xs font-semibold text-slate-600">{label}<input required={key === 'nama'} type={key === 'tanggal_tanam' ? 'date' : 'text'} value={form[key] || ''} onChange={(event) => setForm({ ...form, [key]: event.target.value })} className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal outline-none focus:border-emerald-700" /></label>)}</div>{[['manfaat_utama', 'Manfaat utama'], ['cara_pengolahan', 'Cara pengolahan'], ['cara_menanam', 'Cara menanam']].map(([key, label]) => <label key={key} className="block text-xs font-semibold text-slate-600">{label}<textarea rows={3} value={form[key] || ''} onChange={(event) => setForm({ ...form, [key]: event.target.value })} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-normal leading-6 outline-none focus:border-emerald-700" /></label>)}<fieldset><legend className="text-xs font-semibold text-slate-600">Kategori khasiat</legend><div className="mt-2 flex flex-wrap gap-2">{categories.map((category) => <label key={category.id} className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium ${form.kategori_ids.includes(category.id) ? 'border-emerald-700 bg-emerald-50 text-emerald-900' : 'border-slate-200 text-slate-600'}`}><input type="checkbox" checked={form.kategori_ids.includes(category.id)} onChange={() => toggleCategory(category.id)} className="accent-emerald-800" />{category.nama}</label>)}</div></fieldset>{error && <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}<div className="sticky bottom-0 flex justify-end gap-2 bg-white py-2"><Button type="button" variant="secondary" onClick={() => setOpen(false)}>Batal</Button><Button disabled={busy}>{busy ? 'Menyimpan...' : 'Simpan tanaman'}</Button></div></form></DialogContent></Dialog>
    </div>
  );
}
