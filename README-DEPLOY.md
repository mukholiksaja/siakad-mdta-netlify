# Paket Deploy SIAKAD MDTA ke Netlify

## File/folder yang digunakan
- `netlify.toml` — konfigurasi publish directory dan Netlify Functions.
- `site/` — sumber frontend statis dan template service worker.
- `scripts/build-site.mjs` — menghasilkan frontend terkompilasi di `dist/`.
- `netlify/functions/api.mjs` — proxy server-side ke Google Apps Script.

## Langkah deploy
1. Ekstrak ZIP ini.
2. Hubungkan folder hasil ekstrak ke repository Git, lalu hubungkan repository ke Netlify (disarankan), atau deploy menggunakan Netlify CLI.
3. Gunakan base directory root dan biarkan `netlify.toml` menetapkan build command (`npm run build`) dan publish directory (`dist`). Untuk menghasilkan aset lokal, jalankan `npm ci`, lalu `npm run build`; jangan publikasikan `site/` secara langsung.
4. Pertahankan `GAS_WEB_APP_URL` sebagai environment variable khusus Functions. Jangan menyertakan nilainya dalam build frontend atau kode publik.
5. Tinjau Deploy Preview sebelum memublikasikan ke production.
6. Uji login dan seluruh modul aplikasi.

## Backend Apps Script
Backend tetap berjalan di Google Apps Script. Deploy sebagai Web app dan pastikan `doPost(e)` menerima JSON dengan format `{ action, token, payload }`. Jangan mengunggah source backend ke folder publik `site/`.

## Catatan performa
Tailwind dikompilasi dari HTML dan template JavaScript. Gunakan nama utility yang utuh saat menambahkan kelas dinamis agar Tailwind dapat menemukannya. CSS, JavaScript, font dan ikon disajikan oleh Netlify sebagai aset ber-hash; HTML dan service worker direvalidasi. Service worker menyimpan shell aplikasi, bukan respons API. Tidak ada dependensi runtime ke CDN JavaScript, CSS, atau font pihak ketiga pada halaman awal; media yang direferensikan oleh data GAS tetap memakai sumber aslinya.

Permintaan data tetap melalui Netlify Function dan Google Apps Script. Jika penyimpanan mengalami timeout, periksa hasilnya sebelum mengirim ulang; timeout tidak menjamin GAS membatalkan proses.
