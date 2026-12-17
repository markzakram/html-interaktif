# TIU Numerik · HTML Interaktif

**Mulai dari [index.html](index.html).** Klik dua kali file tersebut di File Explorer, kemudian pilih **Buka latihan**. Seluruh latihan dan animasi dapat dipakai secara offline di peramban seperti Chrome atau Edge. Tidak perlu memasang Python, Node.js, atau menjalankan server untuk belajar.

## Isi koleksi

| Versi | Kegunaan |
| --- | --- |
| [TIU Numerik HOTS](outputs/TIU-Numerik-HOTS.html) | Versi utama dengan 60 soal, 244 langkah pembahasan lengkap, 93 langkah cara cepat, pencarian, dan tema gelap atau terang. |
| [Tiga mode belajar](outputs/TIU-Hitungan-3-Mode.html) | Contoh satu soal persen dan pecahan dengan tiga cara belajar. |
| [Animasi hitungan](outputs/TIU-Hitungan-Interaktif.html) | Contoh pertama perubahan dan pencoretan angka. |
| [Perbandingan](prototipe/pembahasan-tiu.html) | Prototipe sepuluh soal rasio. |
| [Pilih faktor](prototipe/pilih-faktor-tiu.html) | Prototipe interaksi memilih pembilang dan penyebut. |

## Cara menilai pembahasan

1. Pilih topik dalam **Daftar materi** atau gunakan nomor soal. Di ponsel, ketuk **Daftar soal**.
2. Gunakan **Letak tantangan** untuk memeriksa bagian yang menguji penalaran.
3. Coba **Tonton**, **Ikuti**, dan **Cara cepat**. Klik **Semua langkah** untuk membandingkan kedua alur tanpa menunggu animasi.
4. Untuk meninjau variasi visual, coba soal 01 untuk pencoretan pecahan, 17 untuk pola deret, 35 untuk perbandingan luas, dan 43 untuk perjalanan dengan jeda.

Keempat kelompok materi mengikuti [KepmenPANRB 674 Tahun 2026, halaman 17](https://data-jdih.menpan.go.id/dokumen/2026kepmenpanrb674.pdf#page=17). Pembagian menjadi 16 soal berhitung, 10 deret angka, 10 perbandingan kuantitatif, dan 24 soal cerita merupakan rancangan koleksi ini. Soal dibuat untuk latihan. Tingkat kesulitan belum dikalibrasi dengan hasil peserta.

## Peta folder

| Lokasi | Isi |
| --- | --- |
| `outputs/` | Tiga aplikasi HTML mandiri dan empat pratinjau PNG. Untuk membawa versi terbaru saja, cukup salin `TIU-Numerik-HOTS.html`. |
| `prototipe/` | Dua contoh awal yang sudah dilengkapi halaman HTML agar bisa dibuka langsung. |
| `src/` | Naskah soal, templat, gaya, animasi, program pembuat HTML, serta salinan asli kedua prototipe. |
| `src/deps/` | Paket GSAP dan MathLive yang dipakai saat pembuatan HTML. |
| `tests/` | Pemeriksaan kunci, navigasi, interaksi, dan tampilan. |
| `docs/` | [Katalog 60 soal](docs/KATALOG.md) · [Panduan pengembangan](docs/PENGEMBANGAN.md) · [Catatan verifikasi](docs/VERIFIKASI.md) |
| `SHA256SUMS.txt` | Sidik digital berkas saat pengarsipan pada 17 Desember 2026. |

**Untuk melanjutkan pengembangan**, buka folder yang berisi README ini sebagai proyek di editor atau aplikasi Codex. Ubah materi di `src/` dan ikuti [panduan pengembangan](docs/PENGEMBANGAN.md).

Saat memindahkan seluruh koleksi, pertahankan susunan folder supaya tautan di halaman pembuka tetap berfungsi. Progres dan tema disimpan oleh peramban. Membuka salinan di lokasi baru dapat menghasilkan progres dan tema awal yang berbeda.
