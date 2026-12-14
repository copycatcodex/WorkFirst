# WorkFirst

**WorkFirst**: social media can wait for the break.

Ekstensi Chrome yang menutup situs sosmed (Facebook, Instagram, YouTube/Shorts, X/Twitter, Threads) dengan overlay selama jam kerja. Overlay hilang sendiri saat jadwal jeda istirahat, dan ada bunyi tanda jeda dimulai.

## Isi folder

| Path | Untuk |
|---|---|
| `extension/` | Kode ekstensi |
| `it/pasang-workfirst.cmd` | Dijalankan di tiap PC karyawan: pasang paksa + kunci Chrome |
| `it/copot-workfirst.cmd` | Mencopot semuanya dari satu PC |
| `logo.svg` | Logo asli. Ikon PNG di `extension/` dan `extension/logo-light.svg` (versi tinta terang untuk latar gelap) dibuat dari file ini |
| `test.js` | Cek logika jadwal (`node test.js`) |

---

## Langkah 1: Coba dulu di PC sendiri (opsional)

1. Buka `chrome://extensions`, nyalakan **Developer mode** (kanan atas).
2. Klik **Load unpacked**, pilih folder `extension`.
3. Buka facebook.com di jam kerja. Overlay harus muncul.

Hapus versi coba ini sebelum lanjut ke langkah 2.

## Langkah 2: Upload ke Chrome Web Store (sekali saja)

1. Buka https://chrome.google.com/webstore/devconsole dan login dengan akun Google kantor.
2. Bayar biaya pendaftaran developer (USD 5, sekali seumur hidup).
3. Buka folder `extension`, blok semua isinya (Ctrl+A), klik kanan, pilih **Compress to ZIP file**.
   Zip harus berisi file-filenya langsung (`manifest.json` di paling atas), bukan folder `extension`.
4. Klik **New item**, lalu upload zip tadi.
5. Isi tab **Store listing**: deskripsi, ikon (`extension/icon128.png`), minimal 1 screenshot (screenshot overlay di facebook.com).
6. Isi tab **Privacy**:
   - Single purpose: "Menutup situs media sosial selama jam kerja."
   - Alasan izin `storage`, `alarms`, `offscreen` dan akses semua situs: menyimpan pengaturan, mengecek jadwal, membunyikan tanda jeda, menampilkan overlay di situs yang diblok.
   - Data usage: tidak mengumpulkan data apa pun.
7. Tab **Distribution**, pilih Visibility: **Unlisted** (tidak muncul di pencarian).
8. Klik **Submit for review**. Review bisa beberapa hari karena ekstensi berjalan di semua situs.
9. Setelah disetujui, catat **ID ekstensi** (32 huruf, ada di dashboard dan di URL halaman ekstensi).

Supaya tidak perlu mengetik ID di setiap PC, buka kedua file di `it/` dengan Notepad dan ganti `ISI_ID_EKSTENSI_DI_SINI` dengan ID tersebut.

## Langkah 3: Pasang di tiap PC karyawan

1. Copy `it/pasang-workfirst.cmd` ke PC (flashdisk / folder share).
2. Double-click. Klik **Yes** di jendela izin Administrator.
3. Tutup semua jendela Chrome, lalu buka lagi.
4. Cek `chrome://policy`: `ExtensionInstallForcelist` harus berstatus OK.
5. Ekstensi terpasang otomatis dalam 1-2 menit (cek `chrome://extensions`, ada ikon gedung = dikelola organisasi, tidak ada tombol Remove).

Yang dikunci script ini:

| Policy | Efek |
|---|---|
| `ExtensionInstallForcelist` | Ekstensi dipasang paksa, tidak bisa di-remove/disable |
| `IncognitoModeAvailability = 1` | Incognito mati (ekstensi tidak jalan di Incognito) |
| `DeveloperToolsAvailability = 2` | DevTools (F12) mati, tidak bisa mengakali overlay/password |
| `BrowserAddPersonEnabled = 0` | Tidak bisa bikin profil Chrome baru (profil baru = pengaturan kosong) |
| `BrowserGuestModeEnabled = 0` | Mode tamu mati (ekstensi tidak jalan di mode tamu) |

## Langkah 4: Atur pengaturan & password di tiap PC

Pengaturan disimpan **per PC, per profil Chrome**. Jadi di setiap PC:

1. Klik ikon puzzle di toolbar, pilih **WorkFirst**, lalu **Admin settings**.
2. Isi pengaturan, isi **Create an admin password**, lalu **Save settings**.

Pengaturan yang tersedia:

- **Blocked sites**: satu domain per baris. Subdomain ikut (`facebook.com` juga memblok `m.facebook.com`). Perubahan berlaku setelah tab di-reload.
- **Lock screen**: pesan dan gambar/GIF (maks 3 MB).
- **Schedule**: jam kerja dan hari kerja.
- **Focus and break cycle**: kunci X menit, lalu jeda Y menit, berulang dihitung dari jam mulai kerja.
  Contoh default 08:00, kunci 105, jeda 15: bebas pukul 09:45-10:00, 11:45-12:00, 13:45-14:00, 15:45-16:00.
  Jeda 0 = terkunci terus sepanjang jam kerja.
- **Break chime**: bebas dinyalakan/dimatikan karyawan tanpa password (juga dari popup ikon).

Setelah password dibuat, semua pengaturan lain butuh password (**Admin sign-in**). Di bawah siklus tampil daftar jam istirahat hari itu, supaya admin bisa cek hasilnya sebelum menyimpan. Lupa password? Jalankan `copot-workfirst.cmd`, lalu `pasang-workfirst.cmd` lagi (pengaturan kembali ke awal).

## Update versi ekstensi

1. Naikkan `"version"` di `extension/manifest.json` (misal `1.0.0` menjadi `1.0.1`).
2. Zip ulang isi folder `extension/` dan upload di dev console (**Package**, **Upload new package**), lalu submit.
3. PC karyawan mengupdate sendiri dalam beberapa jam. Pengaturan & password tidak hilang.

## Copot dari satu PC

Double-click `it/copot-workfirst.cmd`, lalu restart Chrome. Ekstensi, pengaturan, password, dan semua kunci Chrome di atas ikut dihapus.

## Batasan yang perlu diketahui

- Hanya Chrome. Browser lain (Edge, Firefox) di PC yang sama tidak terblok. Hapus browser lain atau minta IT memblokir instalasinya.
- Karyawan dengan akun **Administrator Windows** bisa menghapus policy di registry. Beri karyawan akun Windows biasa (Standard user).
- Jam kerja yang melewati tengah malam belum didukung.
- Bunyi jeda bisa telat sampai 30 detik.
