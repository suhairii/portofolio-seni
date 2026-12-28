# Portofolio — Ocean Art Exhibition

Website portfolio karya seni bertema **Ocean Blue** (Next.js App Router, Tailwind CSS v4, Three.js / React Three Fiber 3D, GSAP ScrollTrigger, Motion, Lenis).

## Fitur Utama
- **WebGL Painterly Ocean Shader**: Kanvas lautan bergaya cat air yang merespons pergerakan pointer secara real-time, lengkap dengan *Amber Horizon Sun* dan partikel kabut laut.
- **Panoramic Spreads (GSAP Horizontal Pan)**: Galeri bentangan panorama lebar yang meluncur horizontal saat scroll vertikal.
- **Interactive 3D Hardcover Art Book (Three.js)**: Objek buku seni 3D yang bisa diputar, dibuka (*Open Spread*), dan diganti halamannya secara interaktif, ditemani 4 *Vertical Bookmark Prints*.
- **Museum Inspection Lightbox**: Tampilan layar penuh untuk inspeksi detail karya dengan fitur zoom, palet pigmen, serta navigasi keyboard (`←`, `→`, `Esc`).
- **Dual Mode Ocean Tide**: *Morning Tide* (terang kabut laut) dan *Abyssal Tide* (gelap laut dalam).

## Cara Mengganti / Menambah Karya Seni Anda Sendiri
1. Taruh file gambar karya seni Anda (`.jpg`, `.png`, atau `.webp`) di folder `public/artworks/`.
2. Edit katalog tunggal di `src/data/artworks.ts` untuk mengganti judul, seri, medium, ukuran, tahun, dan path gambar.
3. Jalankan build & deploy ulang ke Vercel:
   ```bash
   npm run build
   npx vercel --prod
   ```

## Menjalankan Lokal
```bash
npm install
npm run dev
```
