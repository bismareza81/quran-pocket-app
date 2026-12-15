# Setup API Configuration

## Gemini API Setup (untuk Inspirasi Harian)

### Langkah-langkah:

1. **Buat Google Cloud Project**
   - Kunjungi https://console.cloud.google.com/
   - Buat project baru atau gunakan yang sudah ada
   - Enable Gemini API

2. **Generate API Key**
   - Go to: https://aistudio.google.com/app/apikey
   - Klik "Create API Key"
   - Pilih project Anda
   - Copy API Key yang tergenerate

3. **Update API Key di Code**
   - Buka file: `app/page.tsx`
   - Cari baris: `const apiKey = "AIzaSyAAJWe2HwFvkBGtI_yUfuY-uViTd_61FEc";`
   - Ganti dengan API Key Anda

### Alternatif (Tanpa Gemini API):
Jika tidak ingin menggunakan Gemini API, aplikasi akan secara otomatis:
- Menampilkan ayat Al-Qur'an yang di-generate secara random
- Menampilkan terjemahan Indonesia untuk inspirasi

### Testing:
```bash
npm run dev
# Kunjungi http://localhost:3000
# Klik tombol refresh di bagian "Inspirasi"
```

## Aladhan Prayer Times API
- Sudah terintegrasi otomatis
- Menggunakan geolocation browser user
- Fallback ke Jakarta jika geolocation tidak available

## equran.id API
- Sudah terintegrasi otomatis
- Tidak perlu setup tambahan
- Gratis untuk digunakan
