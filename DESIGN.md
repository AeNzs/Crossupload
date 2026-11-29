# Design Direction: CrossUpload

Reading this as: studio publikasi video lintas platform untuk kreator mandiri dan tim kecil, dengan bahasa visual **utilitas ruang siar Jepang modern** (*Japanese industrial & broadcast minimalism*) yang presisi, tenang, dan terstruktur—mengedepankan ruang napas (*Ma*) serta garis rambut (*hairline*) alih-alih dekorasi berlebih.

Dial: ENERGY 1 / RHYTHM 3 / MOTION 3

## Identitas & Motif

* **Wordmark**: Nama produk `CrossUpload` ditampilkan sebagai tipografi tegas bergaya editorial-teknis dengan indeks numerik monospace (`01`, `02`, `03`) sebagai penanda tahap, tanpa ikon poligon, tanpa ornamen sakura/klise anime, dan tanpa lencana dekoratif teknologi.
* **Motif identitas**: Garis penanda vertikal setebal `2px`–`3px` berwarna merah *Shu-iro* (`--accent`) seperti lampu *tally* kamera siar dan aksen stempel *hanko* modern, dipadukan dengan garis pemisah tipis `1px` (*hairline grid*) pada penanda halaman aktif dan kepala tahapan kerja.
* **Tema bawaan & pilihan**: Gelap *Sumi* (hitam tinta arang) dipilih sebagai bawaan karena pengguna meninjau pratinjau video vertikal berlatar gelap, disertai sakelar terang *Washi* (putih kertas hangat, bukan putih steril) yang menjaga kontras WCAG AA di kedua mode.

## Palet Terukur (2 Netral + 1 Primer + 1 Aksen)

* **Permukaan netral**: Kanvas dasar *Sumi* / *Washi* (`#0d0e11` gelap / `#f5f4f0` terang) dan bidang kerja (`#15171c` gelap / `#ffffff` terang) dengan batas kontrol interaktif bergaris tegas minimal kontras 3:1 (`#6b7280`).
* **Primer fungsional**: Biru *Ai-iro* (indigo Jepang tua) `#1e40af` dengan teks putih `#ffffff` (rasio kontras `8.59:1`, lulus WCAG AA/AAA untuk seluruh ukuran teks tombol).
* **Satu aksen sengaja**: Merah *Shu-iro* / vermilion siar (`#ef4444` gelap / `#b91c1c` terang) dipakai khusus pada motif *playhead*, penanda aktif, dan titik status kredensial—tidak disebar ke seluruh elemen.
* **Warna status**: Hijau *Tokiwa* (hijau pinus terukur), kuning *Kitsune* (ochre tua), dan merah *Shu-iro* hanya muncul saat merepresentasikan status nyata antrean atau validasi, masing-masing lulus rasio >= 4.5:1 terhadap latarnya.

## Alasan Satu Baris untuk Keputusan Utama (R-31)

* **Mengapa palet ini**: Netral gelap *Sumi* menjaga akurasi persepsi warna video pratinjau, mode terang *Washi* mengurangi silau saat sesi panjang, dan primer *Ai-iro* `#1e40af` menjamin kontras tombol utama `8.59:1` di kedua tema.
* **Mengapa tata letak RHYTHM 3**: Setiap bagian memiliki bentuk berbeda sesuai tugasnya dengan pendekatan ruang kosong *Ma* (panel monitor lengket di kiri untuk video, kisi tombol terbuka di atas kanvas untuk tujuan, bidang berbingkai tipis untuk editor teks, bilah aksi bawah untuk jadwal, dan daftar baris kronologis tanpa kartu statistik kembar di halaman Antrean).
* **Mengapa tipografi ini**: Tumpukan *sans-serif* sistem yang mendukung presisi Latin dan metrik Jepang (`"Hiragino Sans"`, `"Yu Gothic UI"`, `"Meiryo"`, `"Segoe UI"`, sans-serif) ditambah *monospace* untuk penomoran tahap dan stempel waktu, dengan skala fluida `clamp()` agar terbaca jelas dari 360px hingga monitor lebar.
* **Mengapa skala spasi ini**: Jarak antarbagian menerapkan ritme *Ma* yang tegas antara pengelompokan rapat di dalam kontrol (`8px`–`12px`) dan jeda struktural antar-tahap (`28px`–`36px`) agar urutan kerja terbaca tenang tanpa kotak pembungkus berulang.
* **Mengapa kartu dibatasi**: Pemisahan area mengandalkan garis rambut `1px` dan sudut tajam-terukur (`2px`–`4px`) khas perangkat audio/siar Jepang; latar solid hanya dipakai pada area formulir konten dan baris antrean, sedangkan `box-shadow` dibatasi khusus pada panel melayang (drawer kredensial dan notifikasi toast).
* **Mengapa ikon dibatasi**: Hanya ikon merek platform (YouTube, TikTok, Instagram, Facebook) dan ikon kontrol utilitas bergaris tipis pada bilah atas yang dipertahankan untuk pengenalan cepat tanpa emoji dekoratif atau ilustrasi ornamen.