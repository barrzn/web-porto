---
title: "Melatih IndoBERT Tanpa Membakar GPU: Rahasia Efisiensi pada Analisis Sentimen E-Commerce"
summary: "Bagaimana setelan kombinasi hyperparameter rank (r) dan scaling factor (α) memangkas beban pelatihan model bahasa sekaligus mencegah overfitting pada ulasan pelanggan berbahasa informal?"
lead: "Bagaimana setelan kombinasi hyperparameter rank (r) dan scaling factor (α) memangkas beban pelatihan model bahasa sekaligus mencegah overfitting pada ulasan pelanggan berbahasa informal?"
date: "Dec 01, 2026"
category: "NLP"
time: "3 min read"
cover: "/images/cover-blog1.jpeg"
tags:
  - "Web"
  - "Performance"
  - "Accessibility"
---

## Ulasan Santai E-Commerce dan Beban Komputasi AI

Ulasan pelanggan di lokal pasar Indonesia jarang mengikuti kaidah EYD. Teksnya dipenuhi singkatan, bahasa gaul, hingga campur kode (code-mixing) yang membuat algoritma machine learning klasik seperti Naive Bayes atau SVM gagal menangkap konteks emosi. Model berbasis Transformer seperti IndoBERT mampu memahami nuansa kalimat dua arah tersebut secara akurat, tetapi memiliki satu kendala praktis: melatih ulang seluruh 124,4 juta parameternya (full fine-tuning) menyedot waktu, memori GPU, serta berisiko menghapus pengetahuan bahasa bawaan model.

## Cara Kerja LoRA dan Titik Manis Hyperparameter

Low-Rank Adaptation (LoRA) menyelesaikan masalah ini dengan pendekatan bedah presisi. Alih-alih membongkar seluruh otak IndoBERT, LoRA membekukan bobot asli model dan menyisipkan dua matriks adaptor berukuran sangat kecil (matriks A dan B) secara paralel pada lapisan attention. Pengujian dilakukan menggunakan dataset publik PRDECT-ID (Mendeley Data) berisi 5.400 ulasan produk berlabel bintang 1–5, yang dibagi secara proporsional (stratified split 80:10:10) menjadi 4.320 data latih, 540 validasi, dan 540 data uji. Seluruh tahapan pemrosesan—mulai dari pembersihan serta normalisasi singkatan dan bahasa gaul, pemotongan maksimal 128 token, penyisipan adaptor LoRA, hingga pemetaan skor sentimen—dirangkum dalam alur kerja berikut:

![/images/blog/b1-poto1.png](/images/blog/b1-poto1.png)
<b>Gambar 1.</b> <i>Alur sistem klasifikasi sentimen berbasis IndoBERT + LoRA (PEFT) dan sentiment scoring.</i>

Dalam eksperimen grid search terhadap 16 kombinasi parameter pada 5.400 ulasan PRDECT-ID (skala bintang 1–5), ditemukan bahwa hubungan kapasitas adaptor dan akurasi tidak bersifat linear:

1. Rank Optimal (r = 8): (r) menentukan kapasitas belajar matriks adaptor. Performa sempat turun di r = 4, mencapai puncaknya pada r = 8 (F1-Score 68,43%), lalu kembali merosot saat dinaikkan ke r = 16. Penambahan dimensi berlebih justru menyuntikkan derau (noise) ketimbang informasi baru.

2. Scaling Factor Seimbang (α = 16): Faktor skala mengatur seberapa kuat pembaruan LoRA memengaruhi bobot asli IndoBERT. Nilai α = 16 konsisten unggul di hampir semua variasi rank, sedangkan α = 32 menurunkan performa karena sinyal pembaruannya terlalu agresif hingga merusak representasi bahasa awal model.

![/images/blog/b1-poto2.png](/images/blog/b1-poto2.png)
<b>Gambar 2.</b> <i>Perbandingan F1-Score pada 16 kombinasi hyperparameter rank (r) dan scaling factor (α).</i>

## Adu Efisiensi: LoRA vs. Full Fine-Tuning

Pengujian pada GPU NVIDIA T4 (15 GB VRAM) pada Google Colab membuktikan bahwa mengorbankan sedikit skor akurasi demi efisiensi komputasi merupakan keputusan rekayasa yang sangat rasional.

![/images/blog/b1-table.png](/images/blog/b1-table.png)
![/images/blog/b1-poto3.png](/images/blog/b1-poto3.png)
<b>Gambar 3.</b> <i>Perbandingan F1-Score dan Accuracy antara PEFT (LoRA) dan Full Fine-Tuning.</i>

Kurva loss memperlihatkan kelemahan krusial full fine-tuning: setelah epoch ketiga, galat validasi terus menanjak sementara galat pelatihan menurun—tanda klasik model sekadar menghafal data latih. Sebaliknya, pembekuan bobot utama pada LoRA menjaga kapasitas adaptasi tetap terkendali sehingga kurva belajar bertahan stabil.

![/images/blog/b1-poto4.png](/images/blog/b1-poto4.png)
<b>Gambar 4.</b> <i>Kurva training vs. validation loss: LoRA (kiri) dan Full Fine-Tuning (kanan).</i>

## Titik Buta Model: Mengapa Rating Bintang 3 Sulit Ditebak?

Bedah performa per kelas mengungkap pola menarik yang seragam pada kedua metode. Model tampil sangat tajam pada kutub emosi ekstrem—Bintang 1 (F1 = 0,7529) dan Bintang 5 (F1 = 0,8710)—karena ekspresi bahasanya lugas serta mendominasi 73,74% porsi dataset. Sebaliknya, performa anjlok pada kelas menengah (Bintang 2, 3, dan 4), dengan titik terlemah pada Bintang 3 (F1 = 0,2273 pada LoRA). Kelemahan struktural ini dipicu oleh dua hal: minimnya sampel kelas tengah (hanya sekitar 26% gabungan) dan ambiguitas semantik ulasan pelanggan Indonesia yang kerap mencampur pujian sekaligus keluhan dalam satu kalimat.

## Kesimpulan Model

Eksperimen grid search terhadap 16 kombinasi hyperparameter pada dataset PRDECT-ID membuktikan bahwa hubungan antara kapasitas adaptor dan performa model bersifat non-linear, dengan konfigurasi optimal rank $r = 8$ dan scaling factor $\alpha = 16$ yang mencetak F1-Score tertinggi sebesar 68,43% (akurasi 66,30%). Dibandingkan full fine-tuning (F1-Score 70,08%), LoRA hanya terpaut tipis 1,65 poin persentase namun jauh lebih efisien karena cukup melatih 0,24% dari total 124,44 juta parameter (298.757 bobot), berjalan 27% lebih cepat (383 detik vs. 524 detik), dan memangkas konsumsi puncak VRAM GPU hingga 42,2% (1.750,37 MB vs. 3.028,78 MB). Selain itu, pembekuan bobot pralatih IndoBERT membuat kurva pelatihan LoRA tetap stabil (good fitting) hingga epoch kelima saat full fine-tuning mulai mengalami overfitting sejak epoch ketiga, meskipun kedua metode tetap memiliki kelemahan struktural pada kelas rating menengah—terutama Bintang 3 dengan F1-Score 0,2273 pada LoRA—akibat ketidakseimbangan distribusi data dan ambiguitas semantik ulasan berbahasa informal.

<!-- > Accessibility is not a layer you add at the end. It is a property of the markup you choose at the start. -->
<!-- ```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation: none !important;
    transition: none !important;
  }
}
``` -->
