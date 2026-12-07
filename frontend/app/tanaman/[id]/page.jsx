'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowLeft, Bookmark, Leaf, MapPin, MessageCircle, Star } from 'lucide-react';
import { api, getSession } from '../../../lib/api';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import LeafArtwork from '../../../components/leaf-artwork';

function Stars({ value, interactive = false, onChange }) {
  return <div className="flex items-center gap-1">{[1, 2, 3, 4, 5].map((number) => <button key={number} disabled={!interactive} aria-label={`${number} bintang`} onClick={() => onChange?.(number)} className={interactive ? 'cursor-pointer' : 'cursor-default'}><Star size={interactive ? 25 : 15} className={number <= value ? 'fill-amber-400 text-amber-400' : 'text-slate-300'} /></button>)}</div>;
}

export default function PlantDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [plant, setPlant] = useState(null);
  const [session, setSession] = useState(null);
  const [saved, setSaved] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [reload, setReload] = useState(0);
  const [bookmarkPulse, setBookmarkPulse] = useState(false);

  useEffect(() => {
    setSession(getSession());
    api(`/tanaman/${id}`).then((result) => setPlant(result.data)).catch((requestError) => setError(requestError.message)).finally(() => setLoading(false));
  }, [id, reload]);

  useEffect(() => {
    if (!session?.token) return;
    api('/favorit').then((result) => setSaved(result.data.some((item) => String(item.id) === String(id)))).catch(() => {});
  }, [id, session]);

  async function toggleFavorite() {
    if (!session) return router.push('/login');
    setBusy(true);
    setError('');
    try {
      if (saved) {
        await api(`/favorit/${id}`, { method: 'DELETE' });
        setSaved(false);
        setNotice('Tanaman dihapus dari favorit.');
      } else {
        await api('/favorit', { method: 'POST', body: JSON.stringify({ tanaman_id: Number(id) }) });
        setSaved(true);
        setNotice('Tanaman tersimpan di favorit.');
      }
      setBookmarkPulse(true);
      window.setTimeout(() => setBookmarkPulse(false), 420);
    } catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  }

  async function submitReview(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api(`/tanaman/${id}/ulasan`, { method: 'POST', body: JSON.stringify({ rating, komentar: comment }) });
      setComment('');
      setNotice('Terima kasih, ulasan Anda sudah ditambahkan.');
      setReload((value) => value + 1);
    } catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  }

  if (loading) return <div className="mx-auto max-w-7xl px-5 py-20 text-slate-500">Memuat informasi tanaman...</div>;
  if (!plant) return <div className="mx-auto max-w-7xl px-5 py-20"><p className="text-rose-700">{error || 'Tanaman tidak ditemukan.'}</p><Link href="/tanaman" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800"><ArrowLeft size={16} /> Kembali ke katalog</Link></div>;

  return (
    <div className="mx-auto max-w-7xl px-5 py-8 lg:px-8 lg:py-12">
      <Link href="/tanaman" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-emerald-900"><ArrowLeft size={16} /> Kembali ke katalog</Link>
      <div className="mt-7 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div>
          <div className="rounded-[30px] bg-[#f1f4e8] p-6 sm:p-9">
            <div className="flex flex-wrap gap-2">{(plant.kategori || []).map((item) => <Badge key={item.id} color={item.color}>{item.nama}</Badge>)}</div>
            <LeafArtwork variant={plant.id} className="mt-5 h-44 sm:h-56" />
            <div className="mt-7 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div><div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-emerald-800 shadow-sm"><Leaf size={27} /></div><h1 className="mt-5 text-4xl font-semibold tracking-tight text-emerald-950 sm:text-5xl">{plant.nama}</h1><p className="mt-2 text-lg italic text-slate-600">{plant.nama_latin || 'Nama latin belum dicatat'}</p></div>
              <Button variant={saved ? 'secondary' : 'primary'} onClick={toggleFavorite} disabled={busy} className="shrink-0"><Bookmark size={17} className={`${saved ? 'fill-emerald-800' : ''} ${bookmarkPulse ? 'bookmark-pop' : ''}`} />{saved ? 'Tersimpan' : 'Simpan tanaman'}</Button>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-emerald-950/10 pt-5 text-sm text-slate-600">
              <span className="flex items-center gap-2"><MapPin size={16} className="text-emerald-700" /> Bagian: <b className="font-semibold text-slate-800">{plant.bagian || 'Belum dicatat'}</b></span>
              {plant.tanggal_tanam && <span>Ditanam: {new Date(plant.tanggal_tanam).toLocaleDateString('id-ID')}</span>}
              <span className="flex items-center gap-2"><Stars value={Math.round(Number(plant.rating_rata_rata || 0))} /> <b className="font-semibold text-slate-800">{Number(plant.rating_rata_rata || 0).toFixed(1)}</b> ({plant.total_ulasan || 0} ulasan)</span>
            </div>
          </div>

          <div className="mt-5 grid gap-5">
            <InfoSection eyebrow="01 · Khasiat utama" title="Manfaat tanaman" text={plant.manfaat_utama} />
            <InfoSection eyebrow="02 · Penggunaan" title="Cara pengolahan" text={plant.cara_pengolahan} />
            <InfoSection eyebrow="03 · Budidaya" title="Cara menanam" text={plant.cara_menanam} />
          </div>

          <section className="mt-10">
            <div className="flex items-end justify-between"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-emerald-700">Cerita warga</p><h2 className="mt-2 text-2xl font-semibold text-emerald-950">Ulasan dan pengalaman</h2></div><span className="flex items-center gap-1.5 text-sm text-slate-500"><MessageCircle size={16} /> {plant.total_ulasan || 0}</span></div>
            {session ? <form onSubmit={submitReview} className="mt-5 rounded-3xl border border-emerald-950/[0.08] bg-white p-5 sm:p-6"><label className="text-sm font-semibold text-slate-800">Bagaimana pengalaman Anda?</label><div className="mt-3"><Stars value={rating} interactive onChange={setRating} /></div><textarea value={comment} onChange={(event) => setComment(event.target.value)} required maxLength={2000} rows={3} placeholder="Tulis ulasan yang membantu warga lain..." className="mt-4 w-full resize-y rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10" /><div className="mt-3 flex items-center justify-between"><span className="text-xs text-slate-400">{comment.length}/2000 karakter</span><Button disabled={busy} size="sm">Kirim ulasan</Button></div></form> : <div className="mt-5 flex flex-col justify-between gap-3 rounded-2xl bg-[#f3f5eb] p-5 sm:flex-row sm:items-center"><p className="text-sm text-slate-600">Masuk untuk menyimpan tanaman dan berbagi pengalaman.</p><Button asChild size="sm"><Link href="/login">Masuk untuk mengulas</Link></Button></div>}
            {notice && <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}{error && <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
            <div className="mt-5 grid gap-3">{(plant.ulasan || []).map((review, index) => <article key={`${review.user_id}-${index}`} className="rounded-2xl border border-emerald-950/[0.07] bg-white p-5"><div className="flex items-start justify-between gap-3"><div><p className="font-bold text-slate-800">{review.nama_pengguna}</p><div className="mt-1"><Stars value={review.rating} /></div></div><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-800">Warga</span></div><p className="mt-4 whitespace-pre-line text-sm leading-6 text-slate-600">{review.komentar}</p></article>)}</div>
            {!plant.ulasan?.length && <p className="mt-5 rounded-2xl border border-dashed border-slate-200 py-8 text-center text-sm text-slate-500">Belum ada ulasan. Jadilah yang pertama berbagi pengalaman.</p>}
          </section>
        </div>

        <aside className="h-fit rounded-[28px] border border-emerald-950/[0.07] bg-white p-6 lg:sticky lg:top-24"><p className="text-xs font-bold uppercase tracking-[.17em] text-emerald-700">Ringkasan tanaman</p><dl className="mt-5 space-y-5">{[['Nama', plant.nama], ['Nama latin', plant.nama_latin || '—'], ['Bagian dimanfaatkan', plant.bagian || '—'], ['Nomor koleksi', plant.nomor || '—']].map(([label, value]) => <div key={label}><dt className="text-xs text-slate-400">{label}</dt><dd className="mt-1 text-sm font-semibold text-slate-800">{value}</dd></div>)}</dl><div className="mt-6 rounded-2xl bg-amber-50 p-4 text-xs leading-5 text-amber-900">Informasi ini untuk edukasi pemanfaatan tanaman keluarga. Konsultasikan kondisi kesehatan kepada tenaga medis.</div></aside>
      </div>
    </div>
  );
}

function InfoSection({ eyebrow, title, text }) {
  return <section className="rounded-3xl border border-emerald-950/[0.07] bg-white p-6 sm:p-7"><p className="text-[11px] font-bold uppercase tracking-[.16em] text-emerald-700">{eyebrow}</p><h2 className="mt-2 text-xl font-bold text-emerald-950">{title}</h2><p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">{text || 'Informasi belum tersedia.'}</p></section>;
}
