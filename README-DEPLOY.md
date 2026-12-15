# Paket Deploy SIAKAD MDTA ke Netlify

## File/folder yang digunakan
- `netlify.toml` — konfigurasi publish directory dan Netlify Functions.
- `site/` — frontend statis yang dipublikasikan.
- `netlify/functions/api.mjs` — proxy server-side ke Google Apps Script.

## Langkah deploy
1. Ekstrak ZIP ini.
2. Hubungkan folder hasil ekstrak ke repository Git, lalu hubungkan repository ke Netlify (disarankan), atau deploy menggunakan Netlify CLI.
3. Pastikan Base directory kosong, Build command kosong, dan Publish directory mengikuti `netlify.toml` (`site`).
4. Di Netlify > Site configuration > Environment variables, buat:
   - Key: `GAS_WEB_APP_URL`
   - Value: URL Web App Google Apps Script yang berakhiran `/exec`.
5. Deploy ulang.
6. Uji login dan seluruh modul aplikasi.

## Backend Apps Script
Backend tetap berjalan di Google Apps Script. Deploy sebagai Web app dan pastikan `doPost(e)` menerima JSON dengan format `{ action, token, payload }`. Jangan mengunggah source backend ke folder publik `site/`.

## Catatan penting: status Zero CDN
Paket ini adalah paket deploy minimum, **belum Zero CDN**. `site/index.html` dari sumber masih memuat:
- Tailwind CSS dari `https://cdn.tailwindcss.com`
- Google Fonts dari `fonts.googleapis.com` / `fonts.gstatic.com`
- Phosphor Icons dari `unpkg.com`

Jangan mengklaim aplikasi sudah Zero CDN sebelum ketiga dependensi tersebut dipindahkan ke aset lokal dan diuji. Menghapus tag CDN tanpa mengganti CSS/utilitas dan ikon akan merusak tampilan atau ikon aplikasi.

## Catatan performa
Netlify menyajikan file frontend secara statis. Permintaan data tetap membutuhkan Netlify Function dan Google Apps Script; waktu respons backend, Google Sheets, dan jaringan pengguna tetap memengaruhi loading data. Service worker menyimpan shell aplikasi satu-origin, bukan respons API.
