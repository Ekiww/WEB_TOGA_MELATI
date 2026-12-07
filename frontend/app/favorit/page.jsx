'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Bookmark, Leaf } from 'lucide-react';
import { api, getSession } from '../../lib/api';
import PlantCard from '../../components/plant-card';
import { Button } from '../../components/ui/button';

export default function FavoritesPage() {
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!getSession()?.token) {
      setLoading(false);
      setError('Silakan masuk untuk melihat tanaman favorit Anda.');
      return;
    }
    api('/favorit').then((result) => setPlants(result.data)).catch((requestError) => setError(requestError.message)).finally(() => setLoading(false));
  }, []);

  return <div className="mx-auto min-h-[65vh] max-w-7xl px-5 py-10 lg:px-8 lg:py-14"><div className="flex items-center gap-4"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#edf4e8] text-emerald-800"><Bookmark size={22} /></span><div><p className="text-xs font-bold uppercase tracking-[.16em] text-emerald-700">Koleksi pribadi</p><h1 className="mt-1 text-3xl font-semibold tracking-tight text-emerald-950">Tanaman favorit</h1></div></div>{loading ? <p className="mt-10 text-sm text-slate-500">Memuat favorit...</p> : error ? <div className="mt-8 rounded-3xl bg-[#f3f5eb] p-8"><p className="text-slate-700">{error}</p><Button asChild className="mt-4"><Link href="/login">Masuk</Link></Button></div> : plants.length ? <><p className="mt-6 text-sm text-slate-500">{plants.length} tanaman tersimpan</p><div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{plants.map((plant) => <PlantCard key={plant.id} plant={plant} />)}</div></> : <div className="mt-8 rounded-3xl border border-dashed border-emerald-900/20 px-6 py-16 text-center"><Leaf size={26} className="mx-auto text-emerald-700" /><h2 className="mt-4 text-lg font-bold text-emerald-950">Belum ada tanaman tersimpan</h2><p className="mt-2 text-sm text-slate-500">Simpan tanaman dari halaman detail untuk mengumpulkannya di sini.</p><Button asChild variant="secondary" className="mt-5"><Link href="/tanaman">Jelajahi katalog</Link></Button></div>}</div>;
}
