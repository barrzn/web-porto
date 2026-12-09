# Portfolio (Astro)

## Menjalankan Proyek
```bash
npm install
npm run dev
```

Untuk build produksi:
```bash
npm run build
```

## Cara Pakai Sehari-hari
- **Tambah proyek**: buat file `.md` baru di `src/content/projects/` (lihat contoh `proyek-01.md`).
- **Tambah artikel blog**: buat file `.md` baru di `src/content/blog/` (lihat contoh `building-fast-accessible-portfolio.md`).
- **Ubah warna, font, radius**: edit `src/styles/tokens.css`.
- **Ubah tampilan tiap section**: edit file `.astro` dan `.css` di `src/sections/`.
- **Ubah efek tirai & transisi scroll**: edit `src/scripts/transitions.js` (jangan ubah `id` section `tentang`, `proyek`, `blog`, `kontak` tanpa menyesuaikan `transitions.js`).
