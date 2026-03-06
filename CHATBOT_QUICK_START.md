# 🚀 Quick Start Guide - LeakLens Web Chatbot

Panduan cepat untuk menjalankan chatbot web dengan fitur yang sama seperti telegram_bot.

## 📋 Prasyarat

- Python 3.8+
- Node.js & npm
- PostgreSQL (untuk database breach)
- Google Gemini API Key

## ⚡ Setup Cepat (5 Menit)

### 1. Setup Backend API

```bash
cd /home/misp/webportal_leaklens/backend

# Run setup script
bash setup-chatbot-api.sh
```

### 2. Konfigurasi Environment

Edit file `.env`:

```bash
nano .env
```

Isi dengan kredensial Anda:

```env
GEMINI_API_KEY=sk-xxxxxxxxxxxx  # Dari https://makersuite.google.com
DB_HOST=localhost
DB_NAME=leaklens
DB_USER=your_username
DB_PASSWORD=your_password
DB_PORT=5432
CHATBOT_API_PORT=9998
```

### 3. Jalankan Chatbot API

Pilih salah satu cara:

#### Option A: Direct Python (Development)
```bash
python leaklens_chatbot_api.py
```

#### Option B: PM2 (Production)
```bash
pm2 start leaklens_chatbot_api.py --name "leaklens-chatbot-api" --interpreter python3
pm2 save
pm2 startup
```

#### Option C: Menggunakan script
```bash
bash start-chatbot-api.sh
```

### 4. Verifikasi Service

```bash
# Health check
curl http://localhost:9998/api/health

# Expected response:
# {"status":"ok","service":"LeakLens Chatbot API"}
```

### 5. Update Frontend (Optional)

Jika ingin menggunakan template baru:

```bash
cd /home/misp/webportal_leaklens

# Backup original
mv src/pages/Chatbot.tsx src/pages/Chatbot-original.tsx

# Use new version yang sudah dioptimalkan
mv src/pages/Chatbot-new.tsx src/pages/Chatbot.tsx

# Start development server
npm run dev
```

## ✅ Testing Chatbot

### Via Curl

```bash
# Create session
curl -X POST http://localhost:9998/api/new-session

# Send message
curl -X POST http://localhost:9998/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [{"role": "user", "content": "Cari breach Indonesia"}],
    "sessionId": "your-session-id"
  }'
```

### Via Web Interface

Akses: http://localhost:5173/chat

## 📚 Fitur Chatbot

### 1. **Greeting Detection**
```
User: "Halo!"
Bot: "Halo! Ada yang bisa saya bantu tentang threat intelligence atau data breach?"
```

### 2. **Database Search**
```
User: "Cari breach di Indonesia"
Bot: [Mencari di database] "Found 3 breaches..."
```

### 3. **Language Support**
- Indonesian (Bahasa Indonesia)  
- English

### 4. **Conversation History**
Bot mengingat konteks percakapan sebelumnya

### 5. **Multi-Source Search**
- Semantic search (vector similarity)
- Field-specific search (domain, author, source, dll)
- Combined strategy untuk hasil terbaik

## 📊 Architecture

```
Web UI (Chatbot.tsx)
      ↓
Flask API (port 9998)
      ↓
    ┌─┴─┐
    ↓   ↓
Gemini  PostgreSQL
API     + pgvector
```

## 🔧 Troubleshooting

### Problem: API tidak respond
```bash
# Check jika service running
lsof -i :9998

# Restart service
pkill -f leaklens_chatbot_api
python leaklens_chatbot_api.py
```

### Problem: Database connection error
```bash
# Test PostgreSQL connection
psql -h localhost -U your_username -d leaklens -c "SELECT 1"

# Check .env credentials
cat .env
```

### Problem: Gemini API error
```bash
# Verify API key
echo $GEMINI_API_KEY

# Test API key
curl -X POST "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=$GEMINI_API_KEY"
```

## 📝 File Struktur

```
backend/
├── leaklens_chatbot_api.py         # NEW: Main API service
├── requirements-chatbot.txt         # NEW: Python dependencies
├── setup-chatbot-api.sh            # NEW: Setup script
├── start-chatbot-api.sh            # NEW: Start script
├── CHATBOT_API_README.md           # NEW: Full documentation
├── ecosystem.config.json           # NEW: PM2 config
└── ... (existing files)

src/
├── pages/
│   ├── Chatbot-original.tsx        # Original version
│   ├── Chatbot-new.tsx             # NEW: Improved version
│   └── Chatbot.tsx                 # Active (replace dengan -new.tsx)
└── ... (existing)
```

## 🎯 Performance Monitoring

### Check logs
```bash
# PM2 logs
pm2 logs leaklens-chatbot-api

# atau direct logs
tail -f /home/misp/webportal_leaklens/backend/logs/chatbot-api*.log
```

### Monitor performance
```bash
# Real-time stats
pm2 monit

# atau
ps aux | grep leaklens_chatbot
```

## 📚 Next Steps

1. **Integrate dengan existing systems**: Update routing di web portal
2. **Customize responses**: Edit prompt dalam `generate_ai_response()`
3. **Add caching**: Implementasikan Redis untuk performance
4. **Setup monitoring**: Gunakan Prometheus/Grafana
5. **Deploy to production**: Setup dengan Gunicorn + Nginx

## 💡 Tips

- **First Request Slow**: Normal, Gemini API membutuhkan waktu init
- **Database Queries**: Pastikan PostgreSQL pgvector sudah optimal
- **Conversation History**: Disimpan in-memory, use Redis untuk production
- **API Rate Limiting**: Implementasikan rate limiter untuk production

## 🆘 Support

Lihat dokumentasi lengkap: `CHATBOT_API_README.md`

Troubleshooting: Check logs di `/home/misp/webportal_leaklens/backend/logs/`

## 📞 Contact

Hubungi tim development untuk issues atau feature requests
