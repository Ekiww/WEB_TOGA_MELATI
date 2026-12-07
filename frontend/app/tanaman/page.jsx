import { Suspense } from 'react';
import Catalog from '../../components/catalog';

export default function CatalogPage() {
  return <Suspense fallback={<div className="mx-auto max-w-7xl px-5 py-20 text-slate-500">Memuat katalog...</div>}><Catalog /></Suspense>;
}
