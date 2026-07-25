# Uang Jajan Santri — Versi Disempurnakan v2

Aplikasi ini **100% gratis**, tidak ada langganan/biaya apa pun, dan bisa
diinstal ke layar utama HP tanpa lewat Play Store (PWA). Semua data
tersimpan di HP masing-masing (localStorage) — tidak dikirim ke server mana pun.

## ✨ Tampilan baru

Desain diganti total dengan tema **"Buku Tabungan"** — kartu saldo hijau
tua & emas ala buku tabungan pesantren, lengkap dengan **mode gelap**
(aktifkan di ⚙️ Menu → Pengaturan → Tampilan).

## 🆕 Fitur-fitur penting yang ditambahkan

1. **Kategori transaksi** — Uang Jajan, SPP/Syahriah, Tabungan Wajib,
   Kesehatan, Lainnya. Bisa difilter di halaman Transaksi & Laporan.
2. **Format Rupiah otomatis** saat mengetik nominal (mis. otomatis jadi
   `10.000`), supaya tidak salah ketik.
3. **Konfirmasi ulang untuk nominal besar** — ambang batas bisa diatur di
   Pengaturan (default Rp200.000), untuk mencegah salah input.
4. **Peringatan saldo rendah** — santri dengan saldo di bawah batas
   minimum (bisa diatur di Pengaturan) muncul badge & peringatan di
   Beranda dan Data Santri.
5. **Kirim info ke Wali via WhatsApp** — tombol "📲 Info ke Wali" /
   "📲 Kirim WA" di halaman Santri, Transaksi, Buku Tabungan, dan Profil
   Santri, langsung membuka WhatsApp dengan pesan siap kirim (nomor HP
   wali otomatis diformat ke 62xxxx).
6. **Cetak struk transaksi & profil santri** — tombol 🖨️ untuk mencetak
   atau simpan sebagai PDF langsung dari HP/laptop.
7. **Impor massal data santri dari CSV** — di halaman Data Santri, unggah
   file `.csv` dengan format `nama,kelas,kamar,wali` (satu santri per
   baris) untuk menambahkan banyak santri sekaligus.
8. **Foto profil santri** (opsional) — muncul sebagai avatar bulat di
   daftar santri dan halaman profil; kalau tidak diisi, otomatis memakai
   inisial nama.
9. **Grafik ringkasan 7 hari terakhir** di Beranda (setoran vs
   penarikan).
10. **Filter laporan lengkap**: rentang tanggal, kelas, dan kategori — plus
    **ringkasan total per kelas** dan **ekspor laporan ke CSV/Excel**
    (bisa dibuka di Google Sheets/Excel/WPS).
11. **Pengingat backup otomatis** — muncul banner kalau sudah 7 hari
    lebih belum backup data.
12. **Riwayat aktivitas** — mencatat kapan password diganti, data
    dihapus, backup/restore dilakukan, dll (lihat di ⚙️ Pengaturan).
13. **Ganti nama & sub judul aplikasi** — supaya bisa dipakai pondok lain
    tanpa edit kode (⚙️ Pengaturan → Identitas Aplikasi).
14. **Hapus semua data** dengan konfirmasi berlapis, untuk yang ingin
    mulai dari nol (tetap disarankan backup dulu).

## Cara pakai (paling gampang — GitHub Pages, gratis selamanya)

1. Buat akun GitHub (gratis) di https://github.com kalau belum punya.
2. Buat repository baru, upload semua isi folder ini.
3. Masuk ke **Settings → Pages**, pilih branch `main` folder `/root`, lalu Save.
4. GitHub akan memberi alamat seperti
   `https://namakamu.github.io/nama-repo/index.html` — buka alamat itu di HP.
5. Di HP, buka link tersebut di Chrome, lalu tap **⬇️ Instal Aplikasi ke HP**
   (atau menu ⋮ → "Tambahkan ke Layar Utama"). Selesai — aplikasi bisa dibuka
   langsung dari layar utama seperti aplikasi biasa, offline sekalipun.

Alternatif hosting gratis lain: Netlify Drop (netlify.com/drop, tinggal
drag-drop folder ini) atau Vercel.

## Login awal

- Username: `admin`
- Password: `12345`

Segera ganti password lewat menu **⚙️ Menu → Pengaturan** setelah pertama
kali login.

## Catatan penting soal data

Semua data (santri, transaksi, saldo, pengaturan) disimpan di
**localStorage** browser HP yang dipakai login — bukan di server/cloud.
Artinya:

- Data **tidak otomatis sinkron** antar HP/device berbeda.
- Kalau cache/data browser dibersihkan, atau ganti HP, data bisa hilang.
- **Rutin backup**: buka menu ⚙️ **Menu → Backup Data**, lalu simpan file
  `.json` yang di-download ke Google Drive/email supaya aman. File itu bisa
  dipakai untuk restore kapan saja lewat tombol "Restore Data" di halaman
  yang sama. Aplikasi akan otomatis mengingatkan kalau sudah lama tidak
  backup.
- Fitur **kirim WhatsApp** hanya membuka draf pesan di aplikasi WhatsApp
  HP kamu — pesan tetap harus ditekan "Kirim" secara manual, dan nomor
  wali harus sudah tersimpan di kontak/terpasang WhatsApp.

Kalau ke depan butuh data yang tersimpan di server dan bisa diakses beberapa
admin/HP sekaligus secara sinkron (real-time, tidak perlu backup manual),
itu perlu backend (database + hosting) — beri tahu saya kalau mau
dikembangkan ke arah situ.
