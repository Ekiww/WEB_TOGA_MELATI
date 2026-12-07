'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Leaf, Menu, Search, X } from 'lucide-react';
import { clearSession, getSession } from '../lib/api';
import { Button } from './ui/button';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [session, setSession] = useState(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const sync = () => setSession(getSession());
    sync();
    window.addEventListener('toga-auth-change', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('toga-auth-change', sync);
      window.removeEventListener('storage', sync);
    };
  }, [pathname]);

  const signOut = () => {
    clearSession();
    setSession(null);
    setOpen(false);
    router.push('/');
  };
  const navClass = (href) => `text-sm font-medium transition ${pathname === href ? 'text-emerald-900' : 'text-slate-600 hover:text-emerald-900'}`;

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-950/5 bg-[#fffdf7]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-800 text-white"><Leaf size={21} /></span>
          <span className="leading-tight"><span className="block text-[15px] font-extrabold tracking-tight text-emerald-950">Ruang TOGA</span><span className="text-[10px] font-medium tracking-[.12em] text-slate-500">UMT · Tangerang</span></span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          <Link className={navClass('/')} href="/">Beranda</Link>
          <Link className={navClass('/tanaman')} href="/tanaman">Katalog tanaman</Link>
          <Link className={navClass('/rekomendasi')} href="/rekomendasi">Rekomendasi</Link>
          {session && <Link className={navClass('/favorit')} href="/favorit">Favorit</Link>}
          {session?.user?.role === 'admin' && <Link className={navClass('/admin')} href="/admin">Dashboard</Link>}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <Link href="/tanaman" aria-label="Cari tanaman" className="rounded-xl p-2.5 text-slate-500 hover:bg-emerald-50 hover:text-emerald-900"><Search size={18} /></Link>
          {session ? (
            <>
              <span className="max-w-28 truncate text-sm font-semibold text-slate-700">{session.user?.nama}</span>
              <Button variant="secondary" size="sm" onClick={signOut}>Keluar</Button>
            </>
          ) : <Button asChild size="sm"><Link href="/login">Masuk</Link></Button>}
        </div>

        <button aria-label={open ? 'Tutup menu' : 'Buka menu'} onClick={() => setOpen(!open)} className="rounded-xl p-2 text-emerald-950 hover:bg-emerald-50 md:hidden">{open ? <X size={22} /> : <Menu size={22} />}</button>
      </div>
      {open && <nav className="grid gap-1 border-t border-emerald-950/5 bg-[#fffdf7] px-5 py-4 md:hidden">
        <Link className="rounded-xl px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-emerald-50" href="/" onClick={() => setOpen(false)}>Beranda</Link>
        <Link className="rounded-xl px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-emerald-50" href="/tanaman" onClick={() => setOpen(false)}>Katalog tanaman</Link>
        <Link className="rounded-xl px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-emerald-50" href="/rekomendasi" onClick={() => setOpen(false)}>Rekomendasi tanaman</Link>
        {session && <Link className="rounded-xl px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-emerald-50" href="/favorit" onClick={() => setOpen(false)}>Favorit tersimpan</Link>}
        {session?.user?.role === 'admin' && <Link className="rounded-xl px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-emerald-50" href="/admin" onClick={() => setOpen(false)}>Dashboard admin</Link>}
        {session ? <button className="rounded-xl px-3 py-3 text-left text-sm font-semibold text-rose-700 hover:bg-rose-50" onClick={signOut}>Keluar dari akun</button> : <Link className="rounded-xl px-3 py-3 text-sm font-semibold text-emerald-900 hover:bg-emerald-50" href="/login" onClick={() => setOpen(false)}>Masuk / daftar</Link>}
      </nav>}
    </header>
  );
}
