# Laporan optimasi performa SIAKAD MDTA

## Perubahan
- `site/index.html` mempertahankan markup dan pembatasan menu berdasarkan peran. Shell login dan navigasi dipisahkan dari sepuluh modul rute. Skeleton terlihat saat modul atau data dimuat, dan kegagalan pemuatan awal menyediakan muat ulang manual tanpa mengirim ulang operasi tulis. Navigasi yang sudah berpindah tidak memakai hasil render dari modul sebelumnya.
- `scripts/build-site.mjs`, `package.json`, `package-lock.json`, dan `.gitignore` menambahkan pipeline deterministik untuk CSS Tailwind, minifikasi, pemisahan JavaScript, font Plus Jakarta Sans lokal, dan subset dua bobot Phosphor. Amiri dihapus karena tidak digunakan. Tidak ada perubahan rasio, tata letak, atau sumber media pengguna; ikon PWA sudah SVG 451 byte. Foto dan tanda tangan dalam rapor tetap dimuat untuk kebutuhan cetak, tanpa dipindahkan ke CDN publik.
- `netlify.toml` dan `site/sw.js` menetapkan `dist/` sebagai output, `immutable` hanya untuk aset ber-hash, serta revalidasi pada HTML dan service worker. Service worker memanfaatkan navigation preload jika tersedia dan menyediakan shell offline tanpa menyimpan respons API. Rute hash, direktori Functions, dan bundler tetap sama.
- `site/index.html` dan `netlify/functions/api.mjs` memparalelkan dua permintaan awal Data Santri dan menggabungkan `dashboard.summary` identik hanya saat masih berjalan, berdasarkan sesi dan filter. Proxy memberi batas waktu 38 detik dan browser 42 detik; respons fungsi tetap `no-store`, termasuk error. Tidak ada cache data lintas sesi atau retry otomatis pada autentikasi maupun penulisan. `README-DEPLOY.md` menjelaskan alur build baru.

## Perbandingan sebelum dan sesudah
Chromium headless, tiga cold load per skenario, median, cache browser dan service worker dinonaktifkan untuk mengukur login awal. Desktop 1.366 × 900 di runner; mobile 390 × 844 dengan CPU 4× lebih lambat, latensi 150 ms, unduh 1,6 Mbps. Baseline menyajikan file asli dengan CDN eksternal aktif, kandidat menyajikan aset produksi dari pipeline yang sama dengan pembungkus HTTP lokal dan Brotli. Ini hasil **lab lokal**, bukan hasil Lighthouse, data lapangan, atau verifikasi Deploy Preview.

| Metrik | Desktop sebelum → sesudah | Mobile sebelum → sesudah |
| --- | ---: | ---: |
| FCP | 528 → 68 ms | 1.692 → 436 ms |
| LCP | 576 → 104 ms | 1.808 → 472 ms |
| Estimasi TBT dari long task startup | 5 → 0 ms | 227 → 0 ms |
| CLS | 0,004 → 0 | 0,146 → 0 |
| Waktu sampai `loadEventEnd` | 582 → 85 ms | 3.810 → 793 ms |
| Respons jaringan (termasuk dokumen) | 13 → 6 | 13 → 6 |
| Transfer tercatat di Chromium | 549,8 → 61,5 kB | 549,8 → 61,5 kB |

- Ukuran sebelum kompresi: HTML **299,9 → 2,4 kB**. JavaScript awal **288,4 kB inline** ditambah **407,3 kB runtime Tailwind** dan pemuat ikon menjadi **28,7 kB**, tanpa runtime Tailwind. CSS berubah dari **8,7 kB inline** ditambah CSS ikon/font eksternal dan utilitas yang dibuat browser menjadi **46,6 kB** CSS mandiri. Semua file publik berubah dari **302,7 kB** menjadi **385,9 kB** karena distribusi font dan ikon menjadi lokal; total file publik bukan transfer awal.
- Di production, satu permintaan `auth.me` tanpa token sebelum perubahan ditolak backend dalam **1.788 ms**. Kandidat belum dipublikasikan, sehingga tidak ada angka latensi GAS sesudah. Uji terkontrol mengonfirmasi overlap permintaan daftar dan ringkasan serta satu permintaan upstream untuk dua ringkasan identik; ini bukan pengukuran latensi GAS.

## Regresi dan keamanan
- Chromium dengan API fixture memeriksa login, pemulihan sesi, logout, navigasi awal semua modul, pembatasan menu wali santri, skeleton saat API tertunda, pemuatan ulang modul setelah gagal, satu aksi simpan guru, shell offline, serta tidak adanya error JavaScript pada alur utama yang diuji. Halaman login diperiksa pada kedua ukuran layar, termasuk font, ikon, dan overflow horizontal. Fixture hanya dipakai oleh pengujian, tidak masuk ke aplikasi.
- Pemeriksaan artefak memvalidasi sintaks JavaScript, keberadaan sepuluh modul, kecocokan hash, output deterministik, dan tidak adanya impor CDN pada HTML. Proxy diuji dengan upstream pengganti untuk respons 200, 403, 405, 500, 502, dan 504, `no-store` di setiap jalur, tidak ada retry, dan tidak membocorkan detail error transport. `npm audit` tidak menemukan kerentanan pada saat pemeriksaan. Tidak ada perubahan konfigurasi credential, hak akses, atau skema dan data Sheets.
- Build/deploy Netlify diserahkan ke validasi otomatis platform. Tidak diuji: header CDN dan migrasi service worker dari versi lama pada Deploy Preview, login/logout riil, CRUD lengkap terhadap GAS, hasil cetak rapor, atau browser selain Chromium. Tidak ada operasi tulis ke production. INP dan Core Web Vitals produksi belum diukur; TBT lab tidak mewakili INP. Jangan menganggap target LCP ≤ 2,5 detik, INP ≤ 200 ms, dan CLS ≤ 0,1 sudah tercapai untuk pengguna produksi.

## Tindak lanjut
1. Di Deploy Preview, periksa revalidasi HTML/SW, `immutable` pada `/assets/`, `no-store` pada fungsi, Brotli, dan alur PWA saat upgrade. Uji autentikasi dan CRUD lengkap dengan akun serta data uji non-production sebelum merge.
2. Ukur Lighthouse/Chrome dan data lapangan sesudah rilis, termasuk persentil ke-75 untuk LCP, INP, dan CLS. Bandingkan latensi API per tindakan dengan pengukuran cold dan warm terpisah.
3. Dengan akses ke sumber GAS dan data uji representatif, profilkan biaya operasi Sheets, pertimbangkan endpoint referensi filter yang lebih ringan daripada `dashboard.summary`, lalu evaluasi batch dan pagination. Jangan menambah cache sisi GAS untuk data sensitif tanpa isolasi per pengguna serta strategi invalidasi yang tervalidasi.
