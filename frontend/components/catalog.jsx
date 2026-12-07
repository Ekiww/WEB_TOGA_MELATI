'use client';

import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from 'lucide-react';
import { api } from '../lib/api';
import PlantCard from './plant-card';
import { Badge } from './ui/badge';

function categoryIdsFromParams(params) {
  return [...new Set(params.getAll('kategori').flatMap((value) => value.split(',')).filter((value) => /^\d+$/.test(value)))];
}

export default function Catalog() {
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get('q') || '');
  const [selectedCategories, setSelectedCategories] = useState(() => categoryIdsFromParams(params));
  const [categories, setCategories] = useState([]);
  const [plants, setPlants] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const requestId = useRef(0);

  useEffect(() => {
    api('/kategori').then((result) => setCategories(result.data)).catch(() => {});
  }, []);
  useEffect(() => {
    setQuery(params.get('q') || '');
    setSelectedCategories(categoryIdsFromParams(params));
  }, [params]);

  useEffect(() => {
    const currentRequest = ++requestId.current;
    setLoading(true);
    const timer = window.setTimeout(() => {
      const search = new URLSearchParams({ page: '1', limit: '12' });
      if (query.trim()) search.set('q', query.trim());
      selectedCategories.forEach((id) => search.append('kategori', id));
      api(`/tanaman?${search.toString()}`).then((result) => {
        if (currentRequest !== requestId.current) return;
        setPlants(result.data);
        setPagination(result.pagination);
        setError('');
      }).catch((requestError) => { if (currentRequest === requestId.current) setError(requestError.message); }).finally(() => { if (currentRequest === requestId.current) setLoading(false); });
    }, 250);
    return () => window.clearTimeout(timer);
  }, [query, selectedCategories]);

  async function changePage(page) {
    const currentRequest = ++requestId.current;
    setLoading(true);
    const search = new URLSearchParams({ page: String(page), limit: '12' });
    if (query.trim()) search.set('q', query.trim());
    selectedCategories.forEach((id) => search.append('kategori', id));
    try {
      const result = await api(`/tanaman?${search.toString()}`);
      if (currentRequest !== requestId.current) return;
      setPlants(result.data);
      setPagination(result.pagination);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (requestError) { if (currentRequest === requestId.current) setError(requestError.message); }
    finally { if (currentRequest === requestId.current) setLoading(false); }
  }

  function toggleCategory(id) {
    const value = String(id);
    setSelectedCategories((current) => current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current, value]);
  }

  return (
    <div className="mx-auto min-h-[65vh] max-w-7xl px-5 py-10 lg:px-8 lg:py-14">
      <div className="max-w-2xl"><Badge><SlidersHorizontal size={12} className="mr-1" /> Direktori tanaman herbal</Badge><h1 className="mt-4 text-4xl font-semibold tracking-tight text-emerald-950 sm:text-5xl">Katalog tanaman</h1><p className="mt-3 leading-7 text-slate-600">Cari informasi manfaat, cara pengolahan, dan panduan menanam tanaman obat keluarga.</p></div>

      <div className="mt-8 flex flex-col gap-4 rounded-3xl border border-emerald-950/[0.07] bg-white p-4 sm:p-5">
        <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-[#fdfdf9] px-4"><Search size={18} className="shrink-0 text-emerald-700" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari nama, nama latin, atau keluhan..." className="h-12 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400" />{query && <button aria-label="Hapus pencarian" onClick={() => setQuery('')} className="text-slate-400 hover:text-slate-700"><X size={17} /></button>}</label>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setSelectedCategories([])} className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition ${!selectedCategories.length ? 'border-emerald-800 bg-emerald-800 text-white' : 'border-slate-200 text-slate-600 hover:border-emerald-700'}`}>Semua kategori</button>
          {categories.map((item) => {
            const selected = selectedCategories.includes(String(item.id));
            return <button key={item.id} aria-pressed={selected} onClick={() => toggleCategory(item.id)} className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition ${selected ? 'border-transparent text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-700'}`} style={selected ? { backgroundColor: item.color || '#166534' } : undefined}>{item.nama} <span className={selected ? 'ml-1 opacity-75' : 'ml-1 text-slate-400'}>{item.total_tanaman}</span></button>;
          })}
        </div>
        <p className="text-xs text-slate-500">Pilih beberapa kategori untuk mencari tanaman yang memiliki semua kategori tersebut.</p>
      </div>

      <div className="mt-8 flex items-center justify-between"><p className="text-sm text-slate-500">{loading ? 'Memuat hasil...' : <><span className="font-bold text-slate-800">{pagination.total}</span> tanaman ditemukan</>}</p>{selectedCategories.length > 0 && <button onClick={() => setSelectedCategories([])} className="text-xs font-semibold text-emerald-800">Hapus filter ({selectedCategories.length})</button>}</div>
      {error && <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
      {loading ? <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{Array.from({ length: 8 }).map((_, index) => <div key={index} className="h-64 animate-pulse rounded-[26px] bg-emerald-950/[0.05]" />)}</div> : plants.length ? <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{plants.map((plant) => <PlantCard key={plant.id} plant={plant} />)}</div> : !error ? <div className="mt-5 rounded-3xl border border-dashed border-emerald-900/20 px-6 py-16 text-center"><Search size={25} className="mx-auto text-emerald-700" /><h2 className="mt-4 text-lg font-bold text-emerald-950">Belum ada tanaman yang cocok</h2><p className="mt-2 text-sm text-slate-500">Coba kata lain atau pilih kategori berbeda.</p></div> : null}

      {pagination.totalPages > 1 && <div className="mt-9 flex items-center justify-center gap-3"><button disabled={pagination.page <= 1 || loading} onClick={() => changePage(pagination.page - 1)} className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 disabled:opacity-40"><ChevronLeft size={18} /></button><span className="text-sm text-slate-600">Halaman <b className="text-slate-900">{pagination.page}</b> dari {pagination.totalPages}</span><button disabled={pagination.page >= pagination.totalPages || loading} onClick={() => changePage(pagination.page + 1)} className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 disabled:opacity-40"><ChevronRight size={18} /></button></div>}
    </div>
  );
}
