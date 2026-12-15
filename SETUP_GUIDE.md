# 📖 Pocket Quran - Setup & Configuration Guide

## ✨ Fitur Utama

1. **Al-Qur'an Digital** - Baca Al-Qur'an dengan teks Arab, transliterasi, dan terjemahan
2. **Audio Recitation** - Dengarkan tilawah Al-Qur'an dengan auto-play
3. **Prayer Times** - Jadwal shalat berdasarkan lokasi Anda
4. **Daily Inspiration** - Pesan motivasi harian dari AI berdasarkan ayat Al-Qur'an
5. **Last Read** - Bookmark ayat terakhir dibaca

---

## 🤖 Setup Gemini API (Optional - untuk Daily Inspiration)

### Mengapa perlu?
Fitur "Inspirasi Harian" menggunakan Gemini AI untuk generate pesan motivasi custom berdasarkan ayat random. Aplikasi tetap berfungsi tanpa ini (fallback ke ayat langsung).

### Langkah Setup:

**1. Generate API Key**
- Buka https://aistudio.google.com/app/apikey
- Klik "Create API Key" atau "Get API Key"
- Copy API Key (format: AIza...)

**2. Konfigurasi di Project**
- Rename `.env.example` → `.env.local`
- Edit `.env.local`:
  ```
  NEXT_PUBLIC_GEMINI_API_KEY=AIza_your_key_here
  ```
- Save file

**3. Restart Server**
```bash
npm run dev
```

**4. Test**
- Buka http://localhost:3000
- Klik refresh button di section "Inspirasi"
- Check browser console (F12) untuk verification

### Console Messages
- ✓ Gemini API berhasil generate inspirasi
- ⚠ API key tidak ditemukan, gunakan ayat langsung
- ⚠ Gemini API Error (jika invalid key)

**Tanpa API key tetap berfungsi**: Aplikasi akan menampilkan ayat langsung.

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install --legacy-peer-deps

# 2. Run development server
npm run dev

# 3. Open browser
http://localhost:3000
```

---

## 📱 API yang Digunakan

| API | Status | Setup | Cost |
|-----|--------|-------|------|
| equran.id | ✓ Ready | Auto | Free |
| Aladhan (Prayer Times) | ✓ Ready | Auto | Free |
| Gemini (AI Inspiration) | ✓ Optional | Manual | Free (quota) |

---

## ⚙️ Environment Variables

```dotenv
# Required untuk AI Inspiration (optional)
NEXT_PUBLIC_GEMINI_API_KEY=your_api_key_here
```

---

## 🎯 Features Checklist

- [x] Al-Qur'an Display (Arab, Latin, Indonesian)
- [x] Audio Playback dengan Auto-play
- [x] Prayer Times dengan Geolocation
- [x] Daily Inspiration (dengan/tanpa AI)
- [x] Last Read Bookmark
- [x] View Mode Toggle (Mushaf/List)
- [x] Translation Display Toggle
- [x] Transliteration Display Toggle
- [x] Hydration Fix untuk SSR
- [x] TypeScript Support
- [x] Mobile Responsive

---

## 📝 Notes

- Aplikasi fully functional **tanpa Gemini API**
- Fallback otomatis ke ayat Al-Qur'an jika AI gagal
- Semua API gratis untuk digunakan
- API key Gemini jangan di-commit ke repository

---

## 🆘 Troubleshooting

### Server tidak start?
```bash
# Kill node processes
Get-Process node | Stop-Process -Force

# Remove .next
Remove-Item -Path .next -Recurse -Force

# Reinstall
npm install --legacy-peer-deps

# Try again
npm run dev
```

### Inspirasi tidak berubah?
- Check console untuk error messages
- Restart server setelah update `.env.local`
- Verify API key format

---

## 📚 Resources

- Al-Qur'an API: https://equran.id/apiv2
- Aladhan API: https://aladhan.com/
- Gemini API: https://ai.google.dev/
