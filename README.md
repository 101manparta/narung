# Narung Coffee & Eatery — Landing Page & Menu Showcase CMS (React + Express + Supabase)

Website resmi **Narung Coffee & Eatery** sebagai *editorial landing page* profesional untuk menampilkan profil kedai, suasana ruang (*Spaces & Signature Menu*), katalog **Curated Menu Board** (Coffee, Non-Coffee, Pastry, Eatery), informasi kunjungan (*order directly offline in-store*), serta **Staff Portal (Admin CMS)** untuk mengelola menu dan mengunggah gambar.

---

## Langsung Deploy ke Vercel (Tanpa Wajib Environment Variable)

Anda bisa **langsung upload / import repository ini ke Vercel dan klik Deploy tanpa menambahkan Environment Variable apa pun**:
- Seluruh halaman, intro animasi, galeri *Spaces*, *Curated Menu Board*, dan informasi kunjungan langsung aktif (`storage: "local-fallback"`).
- **Staff Portal** tetap bisa diakses lewat tautan **`Staff Portal`** di footer (buat passcode pertama kali langsung dari UI, atau ubah Spaces/Menu & upload foto).
- Jika suatu saat ingin penyimpanan database & gambar permanen lintas server di **Supabase**, barulah Anda dapat menambahkan *Environment Variables* secara opsional.

---

## Struktur Backend & Database Opsional (`supabase/schema.sql`)

- **`spaces_showcase`**: Menyimpan kartu *Spaces & Signature Menu* (judul, kategori, subjudul, deskripsi, URL gambar, urutan tampil).
- **`menu_items`**: Menyimpan seluruh item menu (*Coffee*, *Non-Coffee*, *Pastry*, *Eatery*), harga IDR, catatan rasa, asal biji/bahan, gambar item opsional, status tampil/tersedia, dan penanda *House Signature*.
- **`admin_config`**: Menyimpan hash passcode staf (`scrypt`) jika belum diset melalui `ADMIN_PASSCODE`.
- **Storage Bucket `narung-media`**: Menyimpan gambar unggahan jika Supabase dihubungkan.

---

## Cara Menjalankan di Terminal Lokal (Setelah Clone dari GitHub)

### 1. Clone Repository & Install Dependencies
```bash
git clone <URL_REPO_GITHUB_ANDA>
cd narung-coffee-eatery
npm install
```

### 2. Jalankan Langsung (Mode Lokal Tanpa `.env` / Tanpa Supabase)
```bash
npm run dev
```
Buka browser di **`http://localhost:3000`**. Data otomatis tersimpan di folder lokal `data/local-store.json` dan foto unggahan di `public/uploads/`.

### 3. Build & Jalankan Mode Produksi
```bash
npm run build
npm start
```

### 4. (Opsional) Menghubungkan Supabase Nanti
Jika sudah siap menggunakan database & storage permanen Supabase:
1. Jalankan isi file `supabase/schema.sql` di **Supabase Dashboard → SQL Editor → New Query**.
2. Isi variabel berikut di `.env` lokal atau **Vercel Project Settings → Environment Variables**:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `ADMIN_PASSCODE` *(opsional)*
   - `SESSION_SECRET` *(opsional, minimal 16 karakter)*
3. Cek `https://domain-anda.vercel.app/api/health` untuk memastikan `"storage": "supabase"`.
