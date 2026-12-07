'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { api, saveSession } from '../../lib/api';
import { Button } from '../../components/ui/button';
import AuthFrame from '../../components/auth-frame';

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const result = await api('/auth/login', { method: 'POST', body: JSON.stringify(form) });
      saveSession(result);
      router.push(result.user.role === 'admin' ? '/admin' : '/tanaman');
    } catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  }

  return <AuthFrame eyebrow="Selamat datang kembali" title="Masuk ke Ruang TOGA" description="Simpan tanaman, berikan ulasan, dan lanjutkan perjalanan kebun herbal Anda.">
    <form onSubmit={submit} className="mt-7 space-y-4"><label className="block text-sm font-semibold text-slate-700">Email<input required type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="nama@email.com" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 font-normal outline-none focus:border-emerald-700" /></label><label className="block text-sm font-semibold text-slate-700">Password<input required type="password" autoComplete="current-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="Masukkan password" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 font-normal outline-none focus:border-emerald-700" /></label>{error && <p className="rounded-xl bg-rose-50 px-3 py-2.5 text-sm text-rose-700">{error}</p>}<Button disabled={busy} className="w-full">{busy ? 'Memeriksa akun...' : 'Masuk'} <ArrowRight size={16} /></Button></form>
    <p className="mt-5 text-center text-sm text-slate-500">Belum punya akun? <Link href="/register" className="font-bold text-emerald-800 hover:text-emerald-950">Daftar sekarang</Link></p>
  </AuthFrame>;
}
