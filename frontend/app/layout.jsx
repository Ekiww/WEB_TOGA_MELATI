import './globals.css';
import Navbar from '../components/navbar';

export const metadata = {
  title: 'Ruang TOGA UMT — Kenali tanaman obat keluarga',
  description: 'Katalog tanaman obat keluarga dengan panduan manfaat, pengolahan, dan budidaya dari kebun TOGA UMT.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        <Navbar />
        <main>{children}</main>
        <footer className="mt-20 border-t border-emerald-950/10 bg-[#f7f8ef]">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-8 text-sm text-slate-500 md:flex-row md:items-center md:justify-between lg:px-8">
            <p className="font-semibold text-emerald-950">Ruang TOGA <span className="font-normal text-slate-500">· Universitas Muhammadiyah Tangerang</span></p>
            <p>Informasi edukasi tanaman obat keluarga.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
