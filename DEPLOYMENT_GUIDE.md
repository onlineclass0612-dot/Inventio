# 🚀 Panduan Deployment: Inventio Inventory Management

Panduan lengkap langkah demi langkah untuk melakukan deploy:
- **Backend (Laravel REST API)** ke **Render**
- **Frontend (React + Vite SPA)** ke **Vercel**

---

## 📌 Prasyarat
1. Akun **[GitHub](https://github.com/)**
2. Akun **[Render](https://render.com/)** (Gratis)
3. Akun **[Vercel](https://vercel.com/)** (Gratis)
4. Git terinstall di komputer Anda

---

##  Schritt 1: Push Project ke GitHub

Buka terminal di root folder `c:\Porto\InventoryManagement`:

```bash
# 1. Inisialisasi git repository
git init

# 2. Tambahkan semua file (file sensitif seperti .env dan vendor otomatis diabaikan oleh .gitignore)
git add .

# 3. Commit
git commit -m "feat: complete inventory management system with void feature"

# 4. Buat repository baru di https://github.com/new (misal: inventio-inventory)
# Lalu hubungkan dan push:
git branch -M main
git remote add origin https://github.com/USERNAME_ANDA/NAMA_REPO_ANDA.git
git push -u origin main
```

---

##  Schritt 2: Deploy Backend & Database ke Render

### Opsi A: Menggunakan Database PostgreSQL Render (Paling Mudah & Gratis)

1. **Buat Database PostgreSQL di Render**:
   - Masuk ke dashboard [Render](https://dashboard.render.com/)
   - Klik **New +** > **PostgreSQL**
   - Isi form:
     - **Name**: `inventio-db`
     - **Database**: `inventory_management`
     - **User**: `inventio_user`
     - **Region**: Singapore / Oregon (pilih yang terdekat)
     - **Plan**: **Free**
   - Klik **Create Database**
   - Setelah aktif, catat **Internal Database URL** atau detail koneksi (`Host`, `Port`, `Database`, `Username`, `Password`).

2. **Deploy Backend Web Service**:
   - Di dashboard Render, klik **New +** > **Web Service**
   - Pilih **Build and deploy from a Git repository**, pilih repository GitHub Anda
   - Isi konfigurasi:
     - **Name**: `inventio-api`
     - **Region**: Sama dengan database (misal: Oregon / Singapore)
     - **Root Directory**: `backend`
     - **Language / Runtime**: **Docker**
     - **Dockerfile Path**: `Dockerfile` (atau `./Dockerfile`)
     - **Instance Type**: **Free**

3. **Atur Environment Variables di Render**:
   Di tab **Environment Variables**, tambahkan:

   | Key | Value | Catatan |
   |:---|:---|:---|
   | `APP_NAME` | `Inventio` | |
   | `APP_ENV` | `production` | |
   | `APP_DEBUG` | `false` | |
   | `APP_KEY` | *(Klik tombol **Generate** atau jalankan `php artisan key:generate --show` secara lokal)* | **Wajib diisi** |
   | `APP_URL` | `https://inventio-api.onrender.com` | Sesuaikan dengan domain Render Anda |
   | `DB_CONNECTION` | `pgsql` | Jika pakai Render Postgres |
   | `DB_HOST` | *(Host dari database Render)* | |
   | `DB_PORT` | `5432` | |
   | `DB_DATABASE` | `inventory_management` | |
   | `DB_USERNAME` | `inventio_user` | |
   | `DB_PASSWORD` | *(Password database Render)* | |
   | `DB_SSLMODE` | `require` | Diperlukan oleh Render Postgres |

4. Klik **Deploy Web Service**.
   - Render akan mem-build container Docker, otomatis menjalankan migrasi database (`php artisan migrate --force`) dan seeding data awal (`php artisan db:seed --force`).
   - Setelah status menjadi **Live**, salin URL backend Anda (contoh: `https://inventio-api.onrender.com`).

---

## ⚡ Schritt 3: Deploy Frontend ke Vercel

1. Masuk ke dashboard [Vercel](https://vercel.com/)
2. Klik **Add New...** > **Project**
3. Pilih repository GitHub Anda (`inventio-inventory`)
4. Pada halaman konfigurasi project:
   - **Framework Preset**: `Vite` (terdeteksi otomatis)
   - **Root Directory**: Klik **Edit** dan pilih folder **`frontend`**
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. **Tambahkan Environment Variable**:
   - Buka accordion **Environment Variables**
   - Tambahkan variabel:
     - **Name**: `VITE_API_URL`
     - **Value**: `https://inventio-api.onrender.com/api` *(Ganti dengan URL backend Render Anda + `/api` di ujungnya)*
6. Klik **Deploy**.

Vercel akan mem-build dan dalam ~1 menit website Anda akan **Live** dengan URL seperti:  
`https://inventio-frontend.vercel.app`

---

## 🔑 Akun Demo Default untuk Login

Setelah deployment selesai, database sudah terisi data demo otomatis dari database seeder:

### 👑 Administrator (Akses Penuh + Fitur Void)
- **Email**: `admin@inventio.com`
- **Password**: `password123`

### 👤 Staff Gudang (Inbound/Outbound Input)
- **Email**: `staff@inventio.com`
- **Password**: `password123`

---

## 💡 Troubleshooting & Tips

- **SPA Routing 404 di Vercel**: Sudah dihandle oleh file `frontend/vercel.json` sehingga refresh halaman pada route seperti `/incoming`, `/outgoing`, `/products` tidak akan error 404.
- **CORS Error**: Backend sudah dikonfigurasi di `config/cors.php` untuk menerima request dari semua domain frontend Vercel secara aman.
- **Render Free Tier Spin Down**: Pada paket gratis Render, backend akan sleep jika tidak ada traffic selama 15 menit. Request pertama setelah sleep membutuhkan waktu ~30-50 detik untuk bangun (cold start).
