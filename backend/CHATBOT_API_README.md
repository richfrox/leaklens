# LeakLens Web Chatbot API

Web service untuk LeakLens Chatbot yang menyediakan HTTP endpoints dengan fungsi yang sama seperti telegram_bot.py. Mengintegrasikan database breach search dengan Gemini AI untuk analisis threat intelligence.

## Fitur

✅ **Database Search**
- Semantic search menggunakan vector embeddings
- Field-specific search (author, domain, source, title, country)
- Combined search strategy untuk hasil optimal

✅ **AI Conversations**
- Powered by Google Gemini API
- Language detection (Indonesian/English)
- Conversation history tracking per session
- Context-aware responses

✅ **Cyber Threat Intelligence**
- Breach data integration
- Impact analysis
- Actor message context
- Breach reason tracking

## Instalasi

### 1. Install Dependencies

```bash
cd /home/misp/webportal_leaklens/backend
pip install -r requirements-chatbot.txt
```

### 2. Setup Environment Variables

Buat file `.env` di folder backend dengan konfigurasi berikut:

```env
# Gemini API
GEMINI_API_KEY=your_gemini_api_key_here

# Database Configuration
DB_HOST=localhost
DB_NAME=leaklens
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_PORT=5432

# API Configuration
CHATBOT_API_PORT=9998
```

## Menjalankan Service

### Development Mode

```bash
cd /home/misp/webportal_leaklens/backend
python leaklens_chatbot_api.py
```

Akses di: `http://localhost:9998`

### Production Mode (dengan Gunicorn)

```bash
pip install gunicorn
cd /home/misp/webportal_leaklens/backend
gunicorn -w 4 -b 0.0.0.0:9998 leaklens_chatbot_api:app
```

### Background Service (menggunakan PM2)

```bash
# Install PM2 jika belum
npm install -g pm2

# Start service
pm2 start leaklens_chatbot_api.py --name "leaklens-chatbot-api" --interpreter python

# Setup autostart
pm2 startup
pm2 save
```

## API Endpoints

### 1. Chat Endpoint

**POST** `/api/chat`

Request:
```json
{
  "messages": [
    {
      "role": "user",
      "content": "Cari breach data Indonesia"
    }
  ],
  "sessionId": "unique-session-id"
}
```

Response:
```json
{
  "choices": [{
    "message": {
      "content": "Found X breaches in Indonesia..."
    }
  }]
}
```

### 2. Create New Session

**POST** `/api/new-session`

Response:
```json
{
  "sessionId": "550e8400-e29b-41d4-a716-446655440000"
}
```

### 3. Get Chat History

**GET** `/api/chat/history/<session_id>`

Response:
```json
{
  "history": [
    {
      "role": "user",
      "message": "Hi",
      "timestamp": "2024-02-09T10:30:00"
    },
    {
      "role": "assistant",
      "message": "Hello!",
      "timestamp": "2024-02-09T10:30:05"
    }
  ]
}
```

### 4. Search Breaches

**POST** `/api/leaks/search`

Request:
```json
{
  "query": "ransomware",
  "limit": 5
}
```

Response:
```json
{
  "results": [
    {
      "id": 1,
      "title": "Breach Title",
      "source": "Breach Forum",
      "country": "ID",
      "author": "Actor Name",
      "domain": "example.com",
      "impact": "High",
      "created_at": "2024-02-09",
      "similarity": 0.85,
      "actor_message": "...",
      "reason": "..."
    }
  ],
  "count": 1
}
```

### 5. Health Check

**GET** `/api/health`

Response:
```json
{
  "status": "ok",
  "service": "LeakLens Chatbot API"
}
```

## Frontend Integration

### Update Chatbot Component

File: `/home/misp/webportal_leaklens/src/pages/Chatbot.tsx` atau gunakan `Chatbot-new.tsx`

Perubahan utama:
1. Endpoint diubah dari port 9999 ke 9998 untuk chatbot API
2. Menambah session ID tracking
3. Support untuk database search queries
4. Language detection otomatis

Gunakan `Chatbot-new.tsx` sebagai pengganti `Chatbot.tsx`:

```bash
# Backup original
mv src/pages/Chatbot.tsx src/pages/Chatbot-original.tsx

# Use new version
mv src/pages/Chatbot-new.tsx src/pages/Chatbot.tsx
```

## Fitur Chatbot

### 1. Greeting Detection
Bot secara otomatis mendeteksi greeting dan merespons dengan notifikasi sambut yang natural.

Contoh: "halo", "pagi", "apa kabar"

### 2. Database Query Detection
Bot mendeteksi pertanyaan yang berkaitan dengan breach data dan melakukan pencarian otomatis.

Contoh: "cari breach Indonesia", "ransomware apa?", "ada kebocoran data?"

### 3. Language Detection
Respons disesuaikan dengan bahasa input (Indonesian/English).

### 4. Conversation Context
Bot menjaga riwayat percakapan per session untuk konteks yang lebih baik.

### 5. Multi-Search Strategy
- **Semantic Search**: Vector similarity untuk hasil yang relevan
- **Field Search**: Exact/partial match pada fields spesifik
- **Combined Search**: Try semantic first, fallback to field search

## Architecture

```
┌─────────────────────────────────────────┐
│       React Frontend (Chatbot.tsx)      │
└──────────────────┬──────────────────────┘
                   │
        HTTP (port 9998)
                   │
┌──────────────────▼──────────────────────┐
│    Flask API (leaklens_chatbot_api.py)  │
├──────────────────────────────────────────┤
│  • Session Management                    │
│  • Message Processing                    │
│  • Database Search (Semantic + Field)    │
│  • Conversation History                  │
└──────────────────┬──────────────────────┘
                   │
        ┌──────────┴──────────┐
        │                     │
    ┌───▼────┐          ┌────▼────┐
    │ Gemini │          │PostgreSQL│
    │  API   │          │ + pgvector│
    └────────┘          └──────────┘
```

## Troubleshooting

### Error: Database Connection Failed
- Pastikan PostgreSQL running
- Check DB_HOST, DB_USER, DB_PASSWORD di .env
- Pastikan pgvector extension terinstall

### Error: GEMINI_API_KEY not found
- Pastikan API key ada di .env
- Generate API key dari: https://makersuite.google.com/app/apikey

### Error: CORS Issue
- CORS sudah di-enable di Flask app
- Pastikan frontend dan backend berjalan di host yang sama atau whitelist diperlukan

### Slow Response Time
- Check database query performance
- Verify embedding generation (bisa slow pada first call)
- Consider using Redis untuk caching

## Performance Tips

1. **Cache Embeddings**: Store embeddings untuk queries yang sering
2. **Database Indexing**: Pastikan pgvector index sudah optimal
3. **Connection Pooling**: Gunakan connection pool untuk PostgreSQL
4. **Async Operations**: Implementasikan async untuk better concurrency

## File Struktur

```
backend/
├── leaklens_chatbot_api.py    # Main chatbot API (NEW)
├── requirements-chatbot.txt   # Python dependencies (NEW)
├── serverbot.js               # Node.js server
├── routes/
│   ├── chatRoutes.js
│   └── leakRoutes.js
├── db/
│   └── connection.js
└── .env
```

## Kontribusi

Untuk menambah fitur:

1. Edit `leaklens_chatbot_api.py`
2. Test dengan curl atau Postman
3. Update Chatbot.tsx jika ada perubahan endpoint
4. Dokumentasikan fitur baru di README ini

## Lisensi

MIT License - Bagian dari LeakLens Project

## Kontak & Support

Hubungi tim development untuk support atau reporting bugs.
