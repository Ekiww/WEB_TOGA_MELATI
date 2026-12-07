'use client';

import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronRight, Flower2, Leaf, Loader2, RefreshCw, Search, SlidersHorizontal, Sparkles } from 'lucide-react';
import { api, cx } from '../../lib/api';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import SpkStepper from '../../components/spk-stepper';
import RekomendasiCard from '../../components/rekomendasi-card';

export default function RekomendasiPage() {
  const [step, setStep] = useState(1);
  const [keluhanList, setKeluhanList] = useState([]);
  const [preferensiList, setPreferensiList] = useState([]);
  const [selectedKeluhan, setSelectedKeluhan] = useState(null);
  const [selectedPreferensi, setSelectedPreferensi] = useState([]);
  const [metode, setMetode] = useState('SAW');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    api('/spk/keluhan')
      .then((res) => setKeluhanList(res.data || []))
      .catch((err) => setError(err.message))
      .finally(() => setInitialLoading(false));
  }, []);

  useEffect(() => {
    if (step === 2 && preferensiList.length === 0) {
      api('/spk/preferensi')
        .then((res) => setPreferensiList(res.data || []))
        .catch(() => {});
    }
  }, [step, preferensiList.length]);

  const togglePreferensi = useCallback((id) => {
    setSelectedPreferensi((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id],
    );
  }, []);

  const fetchRekomendasi = useCallback(async () => {
    setStep(3);
    setLoading(true);
    setError('');
    setResults(null);
    try {
      const res = await api('/spk/rekomendasi', {
        method: 'POST',
        body: JSON.stringify({
          keluhan_id: selectedKeluhan,
          preferensi_ids: selectedPreferensi,
          metode,
        }),
      });
      setResults(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [selectedKeluhan, selectedPreferensi, metode]);

  const resetWizard = useCallback(() => {
    setStep(1);
    setSelectedKeluhan(null);
    setSelectedPreferensi([]);
    setMetode('SAW');
    setResults(null);
    setError('');
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-5 py-9 lg:px-8 lg:py-12">
      {/* Header */}
      <div className="mb-10 text-center">
        <Badge className="mb-5 border-emerald-100 bg-emerald-50/80 px-3.5 py-1.5 text-xs">
          <Sparkles size={13} className="mr-1.5" /> Sistem Pendukung Keputusan
        </Badge>
        <h1 className="text-3xl font-semibold tracking-tight text-emerald-950 sm:text-4xl lg:text-[42px]">
          Rekomendasi Tanaman TOGA
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-slate-600">
          Temukan tanaman yang tepat berdasarkan keluhan dan preferensi Anda
        </p>
        <p className="mx-auto mt-3 max-w-2xl text-xs leading-5 text-slate-500">
          Hasil bersifat edukatif dan bergantung pada skor yang dikelola admin. Bukan pengganti saran tenaga kesehatan.
        </p>
      </div>

      {/* Stepper */}
      <div className="mb-12">
        <SpkStepper currentStep={step} />
      </div>

      {/* Step 1 — Pilih Keluhan */}
      {step === 1 && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="mb-7 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800">
              <Search size={20} />
            </span>
            <div>
              <h2 className="text-lg font-bold text-emerald-950">Apa keluhan Anda?</h2>
              <p className="text-sm text-slate-500">Pilih satu keluhan yang ingin diatasi dengan tanaman TOGA</p>
            </div>
          </div>

          {initialLoading && (
            <div className="flex items-center justify-center py-20">
              <Loader2 size={28} className="animate-spin text-emerald-700" />
              <span className="ml-3 text-sm text-slate-500">Memuat data keluhan...</span>
            </div>
          )}

          {error && !initialLoading && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-6 py-5 text-sm text-rose-700">
              {error}
            </div>
          )}

          {!initialLoading && !error && keluhanList.length === 0 && (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50/50 py-20 text-center">
              <Flower2 size={48} className="text-slate-300" />
              <p className="mt-4 text-sm font-semibold text-slate-500">Belum ada data keluhan</p>
              <p className="mt-1 text-xs text-slate-400">Data keluhan belum tersedia di sistem</p>
            </div>
          )}

          {!initialLoading && keluhanList.length > 0 && (
            <>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {keluhanList.map((keluhan) => {
                  const isSelected = selectedKeluhan === keluhan.id;
                  return (
                    <button
                      key={keluhan.id}
                      type="button"
                      onClick={() => setSelectedKeluhan(keluhan.id)}
                      className={cx(
                        'group flex flex-col items-start rounded-[22px] border-2 p-5 text-left transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_36px_rgba(25,71,48,.08)] sm:p-6',
                        isSelected
                          ? 'border-emerald-700 bg-emerald-50/60 shadow-[0_12px_36px_rgba(25,71,48,.08)]'
                          : 'border-transparent bg-white shadow-[0_3px_16px_rgba(25,71,48,.04)] hover:border-emerald-200',
                      )}
                    >
                      <div className="flex w-full items-center justify-between">
                        <span
                          className={cx(
                            'flex h-10 w-10 items-center justify-center rounded-xl transition-colors duration-300',
                            isSelected ? 'bg-emerald-800 text-white' : 'bg-emerald-50 text-emerald-700 group-hover:bg-emerald-100',
                          )}
                        >
                          <Leaf size={18} />
                        </span>
                        <span
                          className={cx(
                            'flex h-6 w-6 items-center justify-center rounded-full border-2 transition-all duration-300',
                            isSelected
                              ? 'border-emerald-700 bg-emerald-700'
                              : 'border-slate-200 group-hover:border-emerald-300',
                          )}
                        >
                          {isSelected && (
                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                              <path d="M3 6L5.5 8.5L9 3.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          )}
                        </span>
                      </div>
                      <h3 className="mt-4 text-base font-bold text-emerald-950">{keluhan.nama}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{keluhan.deskripsi}</p>
                    </button>
                  );
                })}
              </div>

              <div className="mt-9 flex justify-end">
                <Button
                  disabled={!selectedKeluhan}
                  onClick={() => setStep(2)}
                  className="gap-2"
                >
                  Lanjut <ArrowRight size={16} />
                </Button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Step 2 — Preferensi Tambahan */}
      {step === 2 && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="mb-7 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800">
              <SlidersHorizontal size={20} />
            </span>
            <div>
              <h2 className="text-lg font-bold text-emerald-950">Preferensi Tambahan</h2>
              <p className="text-sm text-slate-500">Atur preferensi untuk hasil yang lebih sesuai kebutuhan Anda</p>
            </div>
          </div>

          <div className="rounded-[22px] border border-emerald-950/[0.07] bg-white p-6 shadow-[0_3px_16px_rgba(25,71,48,.04)] sm:p-8">
            <div className="rounded-xl bg-[#f9faf3] px-5 py-4 text-sm leading-relaxed text-slate-600">
              <p>
                <span className="font-semibold text-emerald-900">Tips:</span> Preferensi membantu menyesuaikan rekomendasi dengan kebutuhan
                spesifik Anda, seperti kemudahan perawatan, ketersediaan bahan, dan cara pengolahan. Bagian ini bersifat opsional — Anda
                bisa langsung mencari rekomendasi tanpa memilih preferensi.
              </p>
            </div>

            {preferensiList.length > 0 && (
              <div className="mt-7">
                <h3 className="text-sm font-bold text-emerald-950">Pilih preferensi yang sesuai</h3>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {preferensiList.map((pref) => {
                    const isSelected = selectedPreferensi.includes(pref.id);
                    return (
                      <button
                        key={pref.id}
                        type="button"
                        onClick={() => togglePreferensi(pref.id)}
                        className={cx(
                          'inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-sm font-semibold transition-all duration-200',
                          isSelected
                            ? 'border-emerald-700 bg-emerald-800 text-white shadow-sm shadow-emerald-800/20'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800',
                        )}
                      >
                        {isSelected && (
                          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                            <path d="M3.5 7L6 9.5L10.5 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        )}
                        {pref.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {preferensiList.length === 0 && (
              <div className="mt-6 flex items-center justify-center py-6">
                <Loader2 size={20} className="animate-spin text-emerald-700" />
                <span className="ml-2 text-sm text-slate-500">Memuat preferensi...</span>
              </div>
            )}

            <div className="mt-8 border-t border-slate-100 pt-7">
              <h3 className="text-sm font-bold text-emerald-950">Metode Perhitungan</h3>
              <p className="mt-1 text-xs text-slate-500">Pilih algoritma yang digunakan untuk menghitung rekomendasi</p>
              <div className="mt-4 flex gap-3">
                {['SAW', 'TOPSIS'].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMetode(m)}
                    className={cx(
                      'flex flex-1 flex-col items-center rounded-2xl border-2 px-5 py-4 transition-all duration-200 sm:flex-none sm:px-8',
                      metode === m
                        ? 'border-emerald-700 bg-emerald-50/60 shadow-sm'
                        : 'border-slate-100 bg-white hover:border-emerald-200 hover:bg-emerald-50/30',
                    )}
                  >
                    <span className={cx('text-sm font-bold', metode === m ? 'text-emerald-900' : 'text-slate-700')}>
                      {m}
                    </span>
                    <span className="mt-1 text-[11px] text-slate-400">
                      {m === 'SAW' ? 'Simple Additive Weighting' : 'Technique for Order Preference'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-9 flex items-center justify-between">
            <Button variant="ghost" onClick={() => setStep(1)} className="gap-2">
              <ArrowLeft size={16} /> Kembali
            </Button>
            <Button onClick={fetchRekomendasi} className="gap-2">
              <Search size={16} /> Cari Rekomendasi
            </Button>
          </div>
        </div>
      )}

      {/* Step 3 — Hasil Rekomendasi */}
      {step === 3 && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          {loading && (
            <div className="flex flex-col items-center justify-center py-24">
              <div className="relative">
                <div className="absolute inset-0 animate-ping rounded-full bg-emerald-200/50" />
                <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
                  <Loader2 size={28} className="animate-spin text-emerald-700" />
                </div>
              </div>
              <p className="mt-6 text-sm font-semibold text-emerald-900">Menghitung rekomendasi...</p>
              <p className="mt-1 text-xs text-slate-400">Menganalisis data tanaman dengan metode {metode}</p>
            </div>
          )}

          {error && !loading && (
            <div className="flex flex-col items-center py-16">
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-6 py-5 text-sm text-rose-700">
                {error}
              </div>
              <Button variant="secondary" onClick={resetWizard} className="mt-6 gap-2">
                <RefreshCw size={15} /> Coba Lagi
              </Button>
            </div>
          )}

          {!loading && !error && results && (
            <>
              <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-bold text-emerald-950">Hasil Rekomendasi</h2>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Badge className="border-emerald-100 bg-emerald-50 text-emerald-800">
                      Metode: {results.metode || metode}
                    </Badge>
                    {results.keluhan && (
                      <Badge className="border-slate-200 bg-slate-50 text-slate-700">
                        Keluhan: {results.keluhan}
                      </Badge>
                    )}
                  </div>
                </div>
                <Button variant="secondary" onClick={resetWizard} className="gap-2 self-start">
                  <RefreshCw size={15} /> Cari Lagi
                </Button>
              </div>

              {results.data && results.data.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {results.data.map((item) => (
                    <RekomendasiCard
                      key={item.tanaman_id}
                      ranking={item.ranking}
                      tanaman_id={item.tanaman_id}
                      nama={item.nama}
                      nama_latin={item.nama_latin}
                      gambar={item.gambar}
                      manfaat_utama={item.manfaat_utama}
                      skor={item.skor}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50/50 py-20 text-center">
                  <Flower2 size={48} className="text-slate-300" />
                  <p className="mt-4 text-sm font-semibold text-slate-500">Tidak ada hasil ditemukan</p>
                  <p className="mt-1 max-w-sm text-xs text-slate-400">
                    Tidak ada tanaman yang cocok dengan keluhan dan preferensi yang dipilih. Coba ubah pilihan Anda.
                  </p>
                  <Button variant="secondary" onClick={resetWizard} className="mt-6 gap-2">
                    <RefreshCw size={15} /> Cari Lagi
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}
