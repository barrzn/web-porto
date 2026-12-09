---
title: "UMKM Profile"
desc: "Platform web yang menggabungkan profil bisnis digital dengan sistem pemesanan makanan"
category: "web"
order: 1
tags:
  - "React"
  - "Laravel"
  - "MySQL"
demo: "https://umkm-company-profile.pages.dev/"
repo: "https://github.com/barrzn/umkm-comprofile"
image: "/images/projects/p1-web-umkm.png"
gallery:
  - "/images/projects/p1-web-umkm.png"
  - "/images/projects/p1-admin-login.png"
  - "/images/projects/p1-admin-dashboard.png"
deskripsi: ""
hasil: |
  1. Menghadirkan platform pemesanan pre-order terstruktur yang menggantikan pencatatan manual dan mencegah bentrok jadwal pickup maupun delivery melalui pembatasan kapasitas per slot.
  
  2. Mempermudah pelanggan memesan langsung tanpa perlu membuat akun, sekaligus memberi admin kendali penuh untuk mengelola produk, jadwal operasional, serta pembaruan status pesanan dan pembayaran dalam satu dashboard.
peran: "Full Stack"

---

Platform web full-stack yang menggabungkan profil bisnis digital dengan sistem pemesanan makanan pre-order terjadwal untuk UMKM kuliner. Sistem ini dirancang untuk merapikan alur pemesanan pelanggan sekaligus mencegah bentrok jadwal produksi dan pengiriman tanpa harus bergantung pada pencatatan manual.
<br>


**Fitur Utama:**

1. **Katalog & Guest Checkout:** Pelanggan dapat menjelajahi profil usaha, mencari produk aktif, mengelola keranjang belanja berbasis Local Storage, hingga melakukan pemesanan langsung tanpa perlu registrasi akun.
2. **Penjadwalan Slot & Metode Layanan:** Mendukung opsi pickup maupun delivery dengan pemilihan tanggal dan jam operasional yang divalidasi otomatis berdasarkan kapasitas maksimal per slot agar tidak terjadi kelebihan pesanan.
3. **Integrasi Konfirmasi WhatsApp:** Setiap pesanan menghasilkan kode transaksi unik dan templat pesan otomatis berisi rincian pesanan untuk dikirim langsung ke WhatsApp admin sebagai konfirmasi pembayaran COD.
4. **Dashboard Administrasi:** Admin memiliki kontrol penuh untuk mengelola katalog produk (CRUD & status ketersediaan), membuka/menutup slot jadwal booking, memantau riwayat transaksi, serta memperbarui status pesanan (pending hingga completed) dan status pembayaran.