'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { api, saveSession } from '../../lib/api';
import { Button } from '../../components/ui/button';
import AuthFrame from '../../components/auth-frame';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ nama: '', email: '', no_telepon: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const result = await api('/auth/register', { method: 'POST', body: JSON.stringify(form) });
      saveSession(result);
      router.push('/tanaman');
    } catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  }

  return <AuthFrame eyebrow="Bergabung dengan komunitas" title="Buat akun warga" description="Daftar untuk menyimpan tanaman favorit dan berbagi pengalaman dengan warga lain.">
    <form onSubmit={submit} className="mt-7 space-y-4"><label className="block text-sm font-semibold text-slate-700">Nama lengkap<input required autoComplete="name" value={form.nama} onChange={(event) => setForm({ ...form, nama: event.target.value })} placeholder="Nama Anda" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 font-normal outline-none focus:border-emerald-700" /></label><label className="block text-sm font-semibold text-slate-700">Email<input required type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="nama@email.com" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 font-normal outline-none focus:border-emerald-700" /></label><label className="block text-sm font-semibold text-slate-700">Nomor telepon <span className="font-normal text-slate-400">(opsional)</span><input type="tel" autoComplete="tel" value={form.no_telepon} onChange={(event) => setForm({ ...form, no_telepon: event.target.value })} placeholder="08xxxxxxxxxx" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 font-normal outline-none focus:border-emerald-700" /></label><label className="block text-sm font-semibold text-slate-700">Password<input required type="password" minLength={8} autoComplete="new-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="Minimal 8 karakter" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 font-normal outline-none focus:border-emerald-700" /></label>{error && <p className="rounded-xl bg-rose-50 px-3 py-2.5 text-sm text-rose-700">{error}</p>}<Button disabled={busy} className="w-full">{busy ? 'Membuat akun...' : 'Buat akun'} <ArrowRight size={16} /></Button></form>
    <p className="mt-5 text-center text-sm text-slate-500">Sudah punya akun? <Link href="/login" className="font-bold text-emerald-800 hover:text-emerald-950">Masuk</Link></p>
  </AuthFrame>;
}
