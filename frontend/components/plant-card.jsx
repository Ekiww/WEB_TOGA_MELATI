'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowUpRight, Bookmark, Star } from 'lucide-react';
import { api, getSession } from '../lib/api';
import { Badge } from './ui/badge';
import LeafArtwork from './leaf-artwork';

export default function PlantCard({ plant }) {
  const router = useRouter();
  const [saved, setSaved] = useState(Boolean(plant.favorit_disimpan));
  const [busy, setBusy] = useState(false);
  const [animate, setAnimate] = useState(false);
  const [notice, setNotice] = useState('');
  const rating = Number(plant.rating_rata_rata || 0);
  const reviewCount = Number(plant.total_ulasan || 0);

  async function toggleFavorite(event) {
    event.preventDefault();
    event.stopPropagation();
    if (busy) return;
    if (!getSession()?.token) {
      router.push('/login');
      return;
    }
    setBusy(true);
    setNotice('');
    try {
      if (saved) {
        await api(`/favorit/${plant.id}`, { method: 'DELETE' });
        setSaved(false);
        setNotice('Dihapus dari favorit');
      } else {
        await api('/favorit', { method: 'POST', body: JSON.stringify({ tanaman_id: Number(plant.id) }) });
        setSaved(true);
        setNotice('Tersimpan di favorit');
      }
      setAnimate(true);
      window.setTimeout(() => setAnimate(false), 420);
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="plant-card group relative flex h-full flex-col rounded-[26px] border border-emerald-950/[0.07] bg-white p-3.5 shadow-[0_5px_22px_rgba(25,71,48,.045)] transition duration-300 hover:-translate-y-1 hover:border-emerald-800/20 hover:shadow-[0_18px_46px_rgba(25,71,48,.12)] sm:p-4">
      <div className="relative overflow-hidden rounded-[22px]">
        <Link href={`/tanaman/${plant.id}`} aria-label={`Lihat detail ${plant.nama}`} className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700">
          <LeafArtwork variant={plant.id} className="plant-card-art transition duration-500 group-hover:scale-[1.035]" />
        </Link>
        <button type="button" onClick={toggleFavorite} disabled={busy} aria-label={saved ? `Hapus ${plant.nama} dari favorit` : `Simpan ${plant.nama} ke favorit`} aria-pressed={saved} className={`bookmark-button absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/70 bg-white/75 text-slate-600 shadow-sm backdrop-blur-md transition duration-200 hover:scale-105 hover:bg-white hover:text-emerald-800 disabled:opacity-60 ${saved ? 'text-emerald-800' : ''}`}>
          <Bookmark size={17} className={`${saved ? 'fill-emerald-700 text-emerald-700' : ''} ${animate ? 'bookmark-pop' : ''}`} />
        </button>
        {notice && <span aria-live="polite" className="absolute bottom-3 left-3 max-w-[75%] truncate rounded-full border border-white/70 bg-white/85 px-3 py-1.5 text-[10px] font-semibold text-emerald-900 shadow-sm backdrop-blur-md">{notice}</span>}
      </div>

      <Link href={`/tanaman/${plant.id}`} className="group/content flex flex-1 flex-col px-1.5 pb-1 pt-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0"><h3 className="truncate text-lg font-bold tracking-tight text-emerald-950">{plant.nama}</h3><p className="mt-1 truncate text-sm italic text-slate-500">{plant.nama_latin || 'Nama latin belum dicatat'}</p></div>
          <ArrowUpRight size={17} className="mt-1 shrink-0 text-slate-300 transition group-hover/content:-translate-y-0.5 group-hover/content:translate-x-0.5 group-hover/content:text-emerald-800" />
        </div>
        <p className="mt-3 line-clamp-3 flex-1 text-sm leading-6 text-slate-600">{plant.manfaat_utama || 'Informasi manfaat belum tersedia.'}</p>
        <div className="mt-4 flex items-center gap-2.5" aria-label={reviewCount ? `Rating ${rating.toFixed(1)} dari 5, ${reviewCount} ulasan` : 'Belum ada ulasan'}>
          <span className="flex items-center gap-0.5" aria-hidden="true">{[1, 2, 3, 4, 5].map((value) => <Star key={value} size={12} className={value <= Math.round(rating) && reviewCount ? 'fill-amber-400 text-amber-400' : 'fill-slate-100 text-slate-200'} />)}</span>
          <span className="text-xs font-bold text-slate-700">{reviewCount ? rating.toFixed(1) : 'Baru'}</span>
          <span className="text-xs text-slate-400">{reviewCount ? `(${reviewCount})` : 'Belum ada ulasan'}</span>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {(plant.kategori || []).slice(0, 2).map((item) => <Badge key={item.id} color={item.color} className="category-glow">{item.nama}</Badge>)}
          {!plant.kategori?.length && <Badge>Tanaman herbal</Badge>}
        </div>
        {plant.catatan_pribadi && <p className="mt-3 line-clamp-2 rounded-xl bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">Catatan: {plant.catatan_pribadi}</p>}
      </Link>
    </article>
  );
}
