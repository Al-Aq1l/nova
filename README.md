# NOVA Sauna & Ice Bath

Website katalog dengan React, Vite, dan TypeScript. Alurnya mengikuti Longevity: beranda, katalog, pilih produk, lalu kirim pilihan lewat WhatsApp. Tidak ada backend, akun, atau pembayaran.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # hasil di dist/
```

| Yang ingin diubah | File |
|---|---|
| Nomor WhatsApp | `src/config.ts` |
| Produk, ukuran, fitur, spesifikasi (ID dan EN) | `src/products.ts` |
| Foto di dalam lingkaran (`orb`) | `src/products.ts` |
| FAQ dan urutan bagian beranda | `src/pages/Home.tsx` |
| Denah ruang, tempat, cara pesan, penggunaan aman | `RoomPlanner.tsx`, `Places.tsx`, `Steps.tsx`, `SafeUse.tsx` di `src/components/` |
| Footer | `src/components/Layout.tsx` |
| Gaya bagian bawah beranda dan footer | `src/sections.css` |
| Bagian Katalog di beranda | `src/components/Catalog.tsx`, gayanya di `src/catalog.css` |
| Gaya halaman detail produk | `src/product.css` |
| Warna, huruf, tata letak | `src/styles.css` |
| Teks adegan 90 °C ke 3 °C dan pernyataan tentang NOVA | `src/components/Stage.tsx` |
| Intro logo: urutan dan durasi | `src/components/intro.ts` |
| Transisi antarhalaman | `src/transitions.ts`, gayanya di `src/motion.css` |
| Bagian yang saling menumpuk saat digulir | `tertahan` dan `meredup` di `src/motion.css` |
| Parallax: kekuatan tiap elemen | `depth(...)` di komponennya, gerakannya di awal `src/sections.css` |
| Logo (vektor) | `src/components/Logo.tsx` |
| Foto | `public/images/`, ukurannya dicatat di `src/images.json` |

Saat deploy, semua rute diarahkan ke `index.html` (SPA fallback) supaya tautan seperti `/katalog/sauna-sungkai` dan `/ukuran` bisa dibuka langsung. Untuk Vercel ini sudah diatur di `vercel.json`.

Bagian beranda punya alamat sendiri tanpa `#`: `/katalog`, `/ukuran`, `/cara-pesan`, `/keamanan`, `/faq` (daftarnya di `src/places.ts`).
