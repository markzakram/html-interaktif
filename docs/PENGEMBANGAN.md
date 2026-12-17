# Panduan pengembangan

## Sumber untuk versi 60 soal

| Komponen | Berkas yang diedit |
| --- | --- |
| Naskah soal dan pembahasan 01–16 | `src/hitung.txt` |
| Naskah soal dan pembahasan 17–26 | `src/deret.txt` |
| Naskah soal dan pembahasan 27–36 | `src/banding.txt` |
| Naskah soal dan pembahasan 37–60 | `src/cerita.txt` |
| Pertanyaan strategi | `src/strategi.txt`, satu baris untuk setiap soal menurut urutan di atas |
| Halaman dan tema | `src/hots.html` dan `src/hots.css` |
| Navigasi, pemutar, dan penyimpanan progres | `src/studio.js` |
| Animasi, persamaan, dan diagram | `src/visuals.js` dan `src/specific.js` |
| Mode Ikuti dan pemeriksaan isian | `src/guide.js` |
| Pemuatan pustaka offline | `src/unpack.js` dan `src/deps/` |
| Pembuatan HTML | `src/pack.py` menghasilkan `src/bank.json` dan `outputs/TIU-Numerik-HOTS.html` |

## Mengubah materi

Gunakan penyandian UTF-8. Setiap blok pada naskah mengikuti pola berikut.

```text
#Judul|Pertanyaan|opsi A;opsi B;opsi C;opsi D;opsi E|jenis:parameter;parameter|Letak tantangan
Nama langkah|operasi@hasil|Penjelasan
>Nama cara cepat|operasi@hasil|Penjelasan
```

- Setiap soal memuat sedikitnya tiga langkah lengkap dan setidaknya satu langkah cepat. Langkah sebelum hasil akhir memakai jawaban numerik. Desimal memakai koma dan pecahan memakai garis miring.
- Hasil terakhir kedua cara harus sama persis dengan satu pilihan jawaban. Posisi pilihan jawaban dapat berubah ketika aplikasi dibuat ulang.
- Format satu baris strategi adalah `pertanyaan|jawaban benar|pengecoh 1|pengecoh 2|penjelasan`.
- Versi ini mengandalkan 60 soal dalam urutan tetap. Untuk menambah atau mengurutkan ulang soal, sesuaikan pemeriksaan jumlah dan pembagian kunci di `pack.py`, indeks animasi khusus di JavaScript, label jumlah soal, katalog, dan pengujian. Indeks JavaScript dimulai dari nol.
- Ubah sumber lebih dahulu. Pembuatan ulang akan mengganti isi bank JSON dan HTML hasil. Perbarui pratinjau, katalog, serta catatan pengujian bila materinya berubah.

## Membuat ulang aplikasi

Jalankan perintah dari folder utama proyek. Ketiga aplikasi yang sudah tersedia dapat langsung dibuka tanpa langkah ini. Lingkungan yang diuji memakai Python 3.11.5, FontTools 4.58.4, dan Matplotlib 3.7.2.

Jika membutuhkan lingkungan Python baru, gunakan PowerShell dengan Python 3.11 terpasang. Pemasangan paket pertama kali memerlukan sumber paket yang tersedia.

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe src\pack.py
.\.venv\Scripts\python.exe tests\validate60.py
```

Perintah untuk membangun dua versi sebelumnya bersifat terpisah.

```powershell
.\.venv\Scripts\python.exe src\build.py
.\.venv\Scripts\python.exe src\combine.py
```

`build.py` memakai `tiu.template.html` dan bentuk karakter STIX dari Matplotlib. `combine.py` juga memakai `lesson.json`, `modes.css`, `tabs.html`, `follow.html`, `quick.js`, `movies.js`, `steps.js`, `select-mode.js`, dan `unpack.js`. Pustaka GSAP 3.15.1 dan MathLive 0.111.4 disimpan dalam arsip lokal berikut font KaTeX yang dipakai. Pemberitahuan pustaka dan font disertakan dalam hasil HTML.

Kedua berkas asli di `src/prototipe/` berupa fragmen HTML. Versi di `prototipe/` memiliki pembungkus halaman dan tautan kembali ke koleksi. Jika fragmen berubah, perbarui juga halaman yang membungkusnya.

## Uji peramban

Pengujian menggunakan Node.js, Playwright, dan Chromium. Pemasangan alat pengembangan pertama kali dapat memerlukan internet.

```powershell
npm.cmd install
npx.cmd playwright install chromium
npm.cmd test
npm.cmd run test:arsip
npm.cmd run test:tampilan
```

`npm.cmd test` memeriksa beranda, 60 soal, dan interaksi pengguna. Dua perintah terakhir menguji versi terdahulu serta tata letak. Hasil tangkapan layar uji disimpan di `test-results/`. Pengujian kunci di Python membandingkan hasil dengan soal yang diarsipkan. Bila mengganti soal, perbarui perhitungan pembanding secara terpisah.

## Memeriksa integritas arsip awal

Jalankan sebelum mengedit proyek. Jika berkas diubah setelah pengarsipan, nilai SHA-256 yang berbeda adalah hal yang wajar.

```powershell
Get-Content -LiteralPath .\SHA256SUMS.txt | ForEach-Object {
    $expected, $relativePath = $_ -split '  ', 2
    if ((Get-FileHash -LiteralPath $relativePath -Algorithm SHA256 -ErrorAction Stop).Hash -ne $expected) {
        throw "Berkas berubah $relativePath"
    }
}
Write-Output 'Pemeriksaan selesai.'
```
