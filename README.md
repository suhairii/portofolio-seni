# Portofolio - Ocean Art Showcase & Dynamic Studio CMS

Website portfolio karya seni bertema **Vertical Ocean Descent** (Next.js 15 App Router, Tailwind CSS v4, Motion, Vercel Blob) yang ringan tanpa WebGL/3D serta dilengkapi halaman manajemen dinamis `/studio` 100% English.

## Fitur Utama (V12)
- **Vertical Ocean Descent**: Gradasi kedalaman laut dari langit awan lembut + matahari terhalang awan + gelombang permukaan santai (`#ddf0ea`) hingga dasar laut gelap (`#133a35`) dengan kontras tipografi dan Navbar yang beradaptasi otomatis pada berapa pun jumlah section.
- **Dynamic Sections, Sub-Groups & Layouts**: Tambah, ubah nama, urutkan, sembunyikan, atau hapus section utama (seperti *Traditional Arts*, *Digital Arts*, *Archive*) beserta sub-kelompok di dalamnya (*Colored Pencil*, *Black and White Pencil*, *Watercolor*, *Shirts Design*, *Infographic*, *Buildings & Goods*, dll.) langsung dari `/studio`.
- **Horizontal Sub-Group Sliding & 5 Layout Engines**: Pilih layout per section: *Horizontal Sub-Group Deck* (slide menyamping antar sub-kelompok via tab, panah, keyboard, dan swipe), *Horizontal Rails per Group*, *Staggered Editorial Spreads*, *Printed Folio & Strips*, dan *Curated Grid*.
- **3-Depth Ocean Ecosystem & Seabed**: Paralaks 3 kedalaman makhluk laut terbuka serta terumbu karang khusus di dasar paling bawah + kuas tap Retina 2x.
- **Dynamic Studio CMS (`/studio`)**: Upload gambar ke **Vercel Blob** (auto-resize + auto-deteksi 4 warna pigmen), Live Gallery Preview, Live Homepage Blueprint, Hero composition controls, ekspor backup JSON, serta Walkthrough interaktif 5 langkah.

## Pengaturan Environment Variables (Vercel)
Lihat `.env.example`:
- `BLOB_READ_WRITE_TOKEN`: Terhubung otomatis dari Vercel Blob store (`portofolio-seni-blob`).
- `STUDIO_PASSCODE`: Secret passcode untuk mengakses `/studio`.
- `STUDIO_SESSION_SECRET`: Secret penandatanganan sesi cookie HMAC-SHA256.

## Menjalankan Lokal & Deploy
```bash
npm install
npm run dev
```

Deploy ke produksi:
```bash
npx tsc --noEmit && npm run build
npx vercel --prod --yes
```
