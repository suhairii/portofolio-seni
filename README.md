# Portofolio - Ocean Art Showcase & Studio CMS

Website portfolio karya seni bertema **Vertical Ocean Descent** (Next.js 15 App Router, Tailwind CSS v4, Motion, Vercel Blob) yang ringan tanpa WebGL/3D serta dilengkapi halaman input dinamis `/studio`.

## Fitur Utama
- **Vertical Ocean Descent**: Gradasi kedalaman laut dari langit awan lembut + matahari terhalang awan + gelombang permukaan santai (`#ddf0ea`) hingga dasar laut gelap (`#133a35`) dengan kontras tipografi adaptif.
- **3-Depth Ocean Ecosystem & Seabed**: Paralaks 3 kedalaman makhluk laut terbuka (penyu, pari manta, paus jauh, ubur-ubur bioluminesens) serta terumbu karang khusus di dasar paling bawah.
- **Tap-Only Liquid Calligraphy Brush**: Kanvas kuas kaligrafi Retina 2x responsif terhadap sentuhan/klik yang menyesuaikan palet kedalaman air.
- **Dynamic Studio CMS (`/studio`)**: Tambah, edit, duplikat, ubah urutan, hapus karya seni, unggah gambar langsung ke **Vercel Blob** (auto-resize + auto-ekstraksi 4 warna pigmen), serta ubah teks galeri tanpa menyentuh kode.
- **Museum Inspection Lightbox & Printed Folio**: Inspeksi penuh karya dengan zoom, palet pigmen, navigasi keyboard, serta buku cetak lipat interaktif.

## Pengaturan Environment Variables (Vercel)
Lihat `.env.example` untuk daftar variabel:
- `BLOB_READ_WRITE_TOKEN`: Otomatis terpasang dari Vercel Blob store (`portofolio-seni-blob`).
- `STUDIO_PASSCODE`: Wajib diatur di Vercel Settings -> Environment Variables untuk membuka kunci `/studio`.
- `STUDIO_SESSION_SECRET` (opsional): Kunci tambahan penandatanganan sesi cookie.

## Menjalankan Lokal & Deploy
```bash
npm install
npm run dev
```

Deploy ke produksi:
```bash
npm run build
npx vercel --prod --yes
```
