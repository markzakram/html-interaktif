# Verifikasi koleksi TIU Numerik

Pengarsipan lokal dilakukan pada 17 Desember 2026. Pengujian peramban menggunakan Chromium melalui Playwright 1.62.1 di Windows.

## Hasil di folder tujuan

| Pemeriksaan | Hasil |
| --- | --- |
| Salinan berkas keluaran | Ketiga HTML dan keempat PNG cocok dengan berkas asli berdasarkan SHA-256. |
| Beranda dan lima tautan aplikasi | Seluruhnya dibuka secara offline pada lebar 1.366 dan 390 piksel. Gambar pratinjau tersedia. |
| Kunci jawaban | Skrip Python memeriksa 60 jawaban akhir terhadap perhitungan pembanding. Semua cocok. |
| Versi utama | Tiga mode, pilihan benar dan salah, ringkasan, dan progres diuji pada 60 soal. |
| Tampilan | Pemeriksaan lebar halaman dan tombol pada 320, 390, 680, 810, 920, 1.024, dan 1.366 piksel tidak menemukan elemen yang melampaui batas pengujian. |
| Akses offline | Tidak ada galat JavaScript atau permintaan jaringan eksternal yang tercatat saat pengujian utama. |

## Pemeriksaan salinan kerja sebelum pengarsipan

- Ketiga aplikasi dibuat ulang dari sumber. Setiap HTML hasil pembuatan ulang identik dengan berkas awal.
- Versi satu soal dan versi tiga mode lulus pengujian navigasi dan interaksi masing-masing.
- Pada versi utama, isian angka negatif, koma dan titik desimal, pecahan, perpindahan mode, serta tata letak rumus dan diagram juga diperiksa.

Pengujian ukuran layar dilakukan melalui simulasi peramban. Hasil ini tidak mengukur tingkat kesulitan peserta atau kompatibilitas semua peramban dan perangkat. Lihat [panduan pengembangan](PENGEMBANGAN.md) untuk mengulang pemeriksaan.
