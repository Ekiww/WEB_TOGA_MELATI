'use client';

import Link from 'next/link';
import { ArrowUpRight, Trophy } from 'lucide-react';
import { cx } from '../lib/api';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import LeafArtwork from './leaf-artwork';

export default function RekomendasiCard({ ranking, tanaman_id, nama, nama_latin, gambar, manfaat_utama, skor }) {
  const skorPersen = Math.round((skor || 0) * 100);
  const isTop3 = ranking <= 3;
  const rankingColors = {
    1: 'bg-amber-400 text-amber-950 ring-amber-300/50',
    2: 'bg-slate-300 text-slate-800 ring-slate-200/50',
    3: 'bg-orange-300 text-orange-900 ring-orange-200/50',
  };

  return (
    <article
      className={cx(
        'group relative flex flex-col overflow-hidden rounded-[26px] border bg-white p-3.5 shadow-[0_5px_22px_rgba(25,71,48,.045)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_46px_rgba(25,71,48,.12)] sm:p-4',
        isTop3 ? 'border-emerald-800/15 hover:border-emerald-800/25' : 'border-emerald-950/[0.07] hover:border-emerald-800/20',
      )}
    >
      <div className="relative overflow-hidden rounded-[22px]">
        {gambar ? <img src={gambar} alt={nama} className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-[1.035]" /> : <LeafArtwork variant={tanaman_id} className="transition duration-500 group-hover:scale-[1.035]" />}
        <span
          className={cx(
            'absolute left-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-sm font-extrabold shadow-md ring-2 backdrop-blur-sm',
            rankingColors[ranking] || 'bg-white/85 text-emerald-900 ring-emerald-100/60',
          )}
        >
          {ranking === 1 ? <Trophy size={16} /> : `#${ranking}`}
        </span>
      </div>

      <div className="flex flex-1 flex-col px-1.5 pb-1 pt-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-lg font-bold tracking-tight text-emerald-950">{nama}</h3>
            <p className="mt-1 truncate text-sm italic text-slate-500">{nama_latin || 'Nama latin belum dicatat'}</p>
          </div>
          <Badge className="shrink-0 tabular-nums">{Number(skor).toFixed(2)}</Badge>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-500">Skor kesesuaian</span>
            <span className="text-emerald-800">{skorPersen}%</span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-emerald-50">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-500 transition-all duration-700 ease-out"
              style={{ width: `${skorPersen}%` }}
            />
          </div>
        </div>

        <p className="mt-4 line-clamp-3 flex-1 text-sm leading-6 text-slate-600">
          {manfaat_utama || 'Informasi manfaat belum tersedia.'}
        </p>

        <div className="mt-5">
          <Button asChild variant="ghost" size="sm" className="w-full justify-center gap-2">
            <Link href={`/tanaman/${tanaman_id}`}>
              Lihat Detail <ArrowUpRight size={15} />
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
