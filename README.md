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
| FAQ dan urutan bagian beranda | `src/pages/Home.tsx` |
| Denah ruang, tempat, cara pesan, penggunaan aman | `RoomPlanner.tsx`, `Places.tsx`, `Steps.tsx`, `SafeUse.tsx` di `src/components/` |
| Footer | `src/components/Layout.tsx` |
| Gaya bagian bawah beranda dan footer | `src/sections.css` |
| Warna, huruf, tata letak | `src/styles.css` |
| Teks adegan 90 °C ke 3 °C | `src/components/Stage.tsx` |
| Intro logo: urutan dan durasi | `src/components/intro.ts` |
| Transisi antarhalaman | `src/transitions.ts`, gayanya di `src/motion.css` |
| Parallax: kekuatan tiap elemen | atribut `data-parallax` di komponennya, mesinnya di `src/parallax.ts` |
| Logo (vektor) | `src/components/Logo.tsx` |
| Foto | `public/images/`, ukurannya dicatat di `src/images.json` |

Saat deploy, arahkan semua rute ke `index.html` (SPA fallback) supaya tautan seperti `/katalog/sauna-sungkai` bisa dibuka langsung.
