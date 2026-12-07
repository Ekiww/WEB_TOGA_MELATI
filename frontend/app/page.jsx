'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpenText, Leaf, Search, ShieldCheck, Sprout, Star, UsersRound } from 'lucide-react';
import { api } from '../lib/api';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';

const highlights = [
  { icon: BookOpenText, title: 'Kenali khasiatnya', text: 'Temukan manfaat dan bagian tanaman yang bisa dimanfaatkan.', tone: 'feature-card--sage' },
  { icon: Sprout, title: 'Mulai menanam', text: 'Ikuti panduan sederhana untuk merawat tanaman di rumah.', tone: 'feature-card--cream' },
  { icon: UsersRound, title: 'Berbagi pengalaman', text: 'Simpan tanaman pilihan dan baca ulasan dari warga.', tone: 'feature-card--mint' },
];

export default function HomePage() {
  const router = useRouter();
  const searchRef = useRef(null);
  const [query, setQuery] = useState('');
  const [stats, setStats] = useState({ plants: 208, categories: 9 });
  const [categories, setCategories] = useState([]);
  const collectionPill = stats.plants >= 200 ? `${Math.floor(stats.plants / 100) * 100}+` : stats.plants;

  useEffect(() => {
    Promise.all([api('/tanaman?limit=1'), api('/kategori')]).then(([plants, cats]) => {
      setStats({ plants: plants.pagination.total, categories: cats.data.length });
      setCategories(cats.data.slice(0, 4));
    }).catch(() => {});
  }, []);

  useEffect(() => {
    function focusSearch(event) {
      const target = event.target;
      const isTyping = target instanceof HTMLElement && (
        target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
      );
      if (event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey && !isTyping) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener('keydown', focusSearch);
    return () => window.removeEventListener('keydown', focusSearch);
  }, []);

  const search = (event) => {
    event.preventDefault();
    router.push(`/tanaman${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`);
  };

  return (
    <>
      <section className="hero-mesh relative isolate overflow-hidden">
        <div aria-hidden="true" className="hero-orb hero-orb--one" />
        <div aria-hidden="true" className="hero-orb hero-orb--two" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-7 px-5 py-14 sm:py-16 md:grid-cols-[1.05fr_.95fr] md:gap-8 md:py-20 lg:px-8 lg:py-24">
          <div className="relative z-10 max-w-2xl">
            <Badge className="mb-6 border-white/70 bg-white/65 px-3 py-1.5 text-xs shadow-sm backdrop-blur-md"><span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-emerald-600" /> Kebun pengetahuan TOGA UMT</Badge>
            <h1 className="max-w-xl text-5xl font-semibold leading-[1.08] tracking-[-.055em] text-emerald-950 sm:text-6xl lg:text-[68px]">Rawat keluarga, mulai dari <span className="font-serif font-medium italic text-emerald-700">tanaman.</span></h1>
            <p className="mt-6 max-w-lg text-base leading-7 text-slate-600 md:text-lg">Jelajahi tanaman obat keluarga, pelajari cara mengolahnya, dan mulai kebun herbal dari rumah.</p>
            <form onSubmit={search} className="hero-search group/search mt-8 flex max-w-xl items-center gap-2 rounded-2xl border border-emerald-950/10 bg-white/90 p-2 shadow-[0_14px_45px_rgba(31,67,44,.09)] backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-emerald-700/30 hover:shadow-[0_20px_55px_rgba(31,67,44,.13)] focus-within:border-emerald-700/50 focus-within:ring-4 focus-within:ring-emerald-800/10">
              <Search size={20} className="ml-3 shrink-0 text-emerald-700 transition-transform duration-300 group-focus-within/search:scale-110" />
              <input ref={searchRef} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari tanaman atau keluhan..." aria-label="Cari tanaman atau keluhan" className="min-w-0 flex-1 bg-transparent px-1 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400" />
              <span className="hidden items-center gap-1.5 whitespace-nowrap rounded-lg bg-slate-50 px-2 py-1.5 text-[10px] font-medium text-slate-400 sm:flex"><kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-sans text-[10px] font-bold text-slate-500">/</kbd> untuk mencari</span>
              <Button className="shrink-0" type="submit">Cari <ArrowRight size={16} /></Button>
            </form>
            <p className="mt-2 pl-4 text-[10px] font-medium text-slate-400 sm:hidden">Tekan / untuk mencari dengan keyboard</p>
            <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3 text-xs text-slate-500">
              <span className="flex items-center gap-2"><ShieldCheck size={15} className="text-emerald-700" /> Pengetahuan lokal terkurasi</span>
              <span>Untuk edukasi dan budidaya keluarga</span>
            </div>
          </div>

          <div className="relative mx-auto flex h-[360px] w-full max-w-[480px] items-center justify-center sm:h-[410px] md:h-[460px]">
            <div aria-hidden="true" className="absolute h-[285px] w-[285px] rounded-full border border-emerald-900/10 sm:h-[350px] sm:w-[350px] md:h-[400px] md:w-[400px]" />
            <div aria-hidden="true" className="absolute h-[235px] w-[235px] rounded-full border border-emerald-900/10 sm:h-[290px] sm:w-[290px] md:h-[330px] md:w-[330px]" />
            <div className="hero-plant relative flex h-[220px] w-[220px] items-center justify-center rounded-[42%_58%_59%_41%/44%_42%_58%_56%] bg-gradient-to-br from-[#dce9cc] to-[#a9c897] shadow-[inset_-22px_-25px_45px_rgba(55,102,54,.14),0_34px_80px_rgba(43,83,44,.13)] sm:h-[270px] sm:w-[270px] md:h-[300px] md:w-[300px]">
              <div aria-hidden="true" className="absolute inset-6 rounded-[44%_56%_52%_48%/48%_44%_56%_52%] border border-white/40" />
              <div className="float-leaf relative flex h-40 w-40 items-center justify-center rounded-full bg-[#edf3e3]/90 text-emerald-800 shadow-[0_20px_60px_rgba(27,77,40,.14)] sm:h-48 sm:w-48 md:h-52 md:w-52"><Leaf size={106} strokeWidth={1} className="rotate-[-28deg]" /></div>
            </div>
            <div className="hero-glass-pill hero-pill--collection absolute right-0 top-2 flex items-center gap-2 rounded-full px-3.5 py-2.5 text-[11px] font-semibold text-emerald-950 sm:right-0 sm:top-5 sm:px-4 sm:text-xs"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-800"><Leaf size={13} /></span><span><b>{collectionPill}</b> koleksi tanaman</span></div>
            <div className="hero-glass-pill hero-pill--reviews absolute left-0 top-14 flex items-center gap-2 rounded-full px-3.5 py-2.5 text-[11px] font-semibold text-slate-800 sm:left-0 sm:top-16 sm:px-4 sm:text-xs"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-100 text-amber-600"><Star size={13} fill="currentColor" /></span><span>Rating warga</span></div>
            <div className="hero-glass-pill hero-pill--categories absolute bottom-1 right-0 flex items-center gap-2 rounded-full px-3.5 py-2.5 text-[11px] font-semibold text-emerald-950 sm:bottom-3 sm:right-3 sm:px-4 sm:text-xs"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#e7eedb] text-emerald-800"><Sprout size={14} /></span><span><b>{stats.categories}</b> kategori TOGA</span></div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div><p className="text-xs font-bold uppercase tracking-[.2em] text-emerald-700">Jelajahi berdasarkan manfaat</p><h2 className="mt-3 text-3xl font-semibold tracking-tight text-emerald-950">Temukan yang keluarga butuhkan</h2></div>
          <Link href="/tanaman" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 hover:text-emerald-950">Lihat semua tanaman <ArrowRight size={16} /></Link>
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {(categories.length ? categories : [
            { id: 1, nama: 'Pencernaan', color: '#C88739' }, { id: 2, nama: 'Pernapasan', color: '#6887BD' },
            { id: 3, nama: 'Metabolik', color: '#9B6BA5' }, { id: 4, nama: 'Daya tahan tubuh', color: '#57916C' },
          ]).map((category) => <Link key={category.id} href={`/tanaman?kategori=${category.id}`} className="group flex items-center justify-between rounded-2xl border border-emerald-950/[0.07] bg-white p-5 transition hover:border-emerald-700/25 hover:bg-[#fbfcf7]"><span className="flex items-center gap-3"><span style={{ backgroundColor: category.color }} className="h-2.5 w-2.5 rounded-full" /><span className="font-semibold text-slate-800">{category.nama}</span></span><ArrowRight size={17} className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-emerald-800" /></Link>)}
        </div>
      </section>

      <section className="bg-[#f5f6ef] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="max-w-xl"><p className="text-xs font-bold uppercase tracking-[.2em] text-emerald-700">Satu langkah lebih dekat</p><h2 className="mt-3 text-3xl font-semibold tracking-tight text-emerald-950">Belajar, menanam, berbagi.</h2><p className="mt-3 leading-7 text-slate-600">Informasi yang kamu butuhkan untuk mengenal tanaman herbal, disusun agar mudah dipahami dan dipraktikkan.</p></div>
          <div className="mt-9 grid gap-4 md:grid-cols-2 lg:grid-cols-12 lg:grid-rows-2">
            {highlights.map(({ icon: Icon, title, text, tone }, index) => <article key={title} className={`feature-card ${tone} group relative overflow-hidden rounded-[28px] p-6 transition duration-300 hover:-translate-y-1 hover:scale-[1.01] sm:p-7 ${index === 0 ? 'md:col-span-2 lg:col-span-7 lg:row-span-2' : 'md:col-span-1 lg:col-span-5'}`}>
              <div className="relative z-10 flex h-full flex-col items-start">
                <span className="feature-icon flex h-12 w-12 items-center justify-center rounded-2xl bg-white/85 text-emerald-800 shadow-[0_8px_24px_rgba(34,72,44,.10)] ring-1 ring-white/80 transition duration-300 group-hover:scale-105"><Icon size={22} /></span>
                <p className="mt-6 text-xs font-bold tracking-[.12em] text-emerald-700">0{index + 1}</p>
                <h3 className="mt-2 text-xl font-bold text-emerald-950">{title}</h3>
                <p className="mt-2 max-w-sm text-sm leading-6 text-slate-600">{text}</p>
                <div className="mt-auto hidden pt-7 lg:block">
                  {index === 0 && <Link href="/tanaman" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 transition group-hover:gap-3">Jelajahi katalog <ArrowRight size={16} /></Link>}
                </div>
              </div>
              <span aria-hidden="true" className="feature-orbit"><Icon size={index === 0 ? 118 : 84} strokeWidth={1} /></span>
            </article>)}
          </div>
          <div className="mt-10 flex flex-col items-start justify-between gap-5 rounded-3xl bg-emerald-900 px-7 py-8 text-white sm:flex-row sm:items-center md:px-10">
            <div><h3 className="text-2xl font-semibold tracking-tight">Mulai dari tanaman yang kamu kenal.</h3><p className="mt-2 text-sm text-emerald-100/80">Katalog terbuka untuk semua, favorit dan ulasan tersedia setelah masuk.</p></div>
            <div className="flex flex-wrap gap-3"><Button asChild variant="secondary" className="shrink-0"><Link href="/tanaman">Jelajahi katalog <ArrowRight size={16} /></Link></Button><Button asChild className="shrink-0"><Link href="/rekomendasi">Cari berdasarkan keluhan <ArrowRight size={16} /></Link></Button></div>
          </div>
        </div>
      </section>
    </>
  );
}
