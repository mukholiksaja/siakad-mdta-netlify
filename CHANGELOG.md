# Changelog

## Belum dirilis — Optimasi performa Netlify
- Mengganti Tailwind runtime dan aset ikon/font eksternal dengan CSS terkompilasi dan aset lokal ber-hash. Memisahkan JavaScript ke shell aplikasi dan modul yang dimuat sesuai rute.
- Mengaktifkan cache immutable pada aset versi, memperbarui service worker, dan mempertahankan revalidasi HTML serta `no-store` untuk respons API.
- Memparalelkan permintaan awal Data Santri, menggabungkan ringkasan identik yang masih berjalan, dan menambahkan batas waktu serta opsi muat ulang manual. Tidak mengulangi otomatis permintaan yang dapat menulis data.
- Menambahkan `PERFORMANCE-AUDIT.md` dan `PERFORMANCE-OPTIMIZATION-REPORT.md`; tidak mengubah skema Google Sheets, peran pengguna, atau `GAS_WEB_APP_URL`.
