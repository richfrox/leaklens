# Perbandingan: Telegram Bot vs Web Chatbot

Dokumentasi lengkap tentang feature parity antara telegram_bot.py dan web chatbot.

## 📊 Feature Comparison

| Fitur | Telegram Bot | Web Chatbot | Catatan |
|-------|-------------|-----------|---------|
| **Core Chat** | ✅ | ✅ | Powered by Gemini API |
| **Language Detection** | ✅ | ✅ | ID/EN detection |
| **Greeting Detection** | ✅ | ✅ | Recognizes natural greetings |
| **Database Search** | ✅ | ✅ | PostgreSQL + pgvector |
| **Semantic Search** | ✅ | ✅ | Vector similarity search |
| **Field Search** | ✅ | ✅ | Author, domain, source, title, country |
| **Combined Search** | ✅ | ✅ | Semantic first, fallback to field |
| **Conversation Context** | ✅ | ✅ | Per-session memory |
| **Embedding Generation** | ✅ | ✅ | Gemini embedding API |
| **Response Formatting** | ✅ | ✅ | Markdown support |
| **Error Handling** | ✅ | ✅ | Graceful error messages |
| **Session Management** | ✅ (user_id) | ✅ (session_id) | Tracked per user |
| **Multi-user Support** | ✅ | ✅ | Independent conversations |
| **UI/UX** | Telegram Chat | Web Interface | Responsive React component |
| **Performance Tracking** | 🔄 | ✅ | Response time display |
| **Media Commands** | ❌ | ✅ | Generate images/videos |

## 🔄 Implementation Parity

### Telegram Bot
```python
# Location: /home/misp/chatbotai telegram/telegram_bot.py
# Framework: python-telegram-bot (AsyncIO)
# Database: PostgreSQL (psycopg2)
# AI: Google Gemini 3 Flash Preview
```

### Web Chatbot
```python
# Location: /home/misp/webportal_leaklens/backend/leaklens_chatbot_api.py
# Framework: Flask + Flask-CORS
# Database: PostgreSQL (psycopg2)
# AI: Google Gemini 2.0 Flash Exp (newer model)
```

## 📝 Method Mapping

| Telegram Method | Web Method | HTTP Endpoint |
|----------------|-----------|---------------|
| `detect_language()` | `detect_language()` | Implicit in /api/chat |
| `is_greeting()` | `is_greeting()` | Implicit in /api/chat |
| `is_database_query()` | `is_database_query()` | Implicit in /api/chat |
| `search_similar_leaks()` | `search_similar_leaks()` | POST /api/leaks/search |
| `search_specific_fields()` | `search_specific_fields()` | POST /api/leaks/search |
| `combined_search()` | `combined_search()` | POST /api/leaks/search |
| `generate_ai_response()` | `generate_ai_response()` | POST /api/chat |
| `add_to_history()` | `add_to_history()` | Implicit in /api/chat |
| `get_conversation_context()` | `get_conversation_context()` | GET /api/chat/history/<session_id> |

## 🎯 Endpoint Mapping

### Telegram Bot Commands
```
/start   → Greeting
/help    → Help information
[text]   → Message handling
```

### Web Chatbot Endpoints
```
POST /api/chat                      → Message handling + greeting/greeting detection
POST /api/new-session              → Initialize session
GET /api/chat/history/<session_id> → Get conversation history
POST /api/leaks/search             → Direct database search
GET /api/health                    → Health check
```

## 🔐 Configuration

### Telegram Bot .env
```env
TELEGRAM_BOT_TOKEN=xxx
GEMINI_API_KEY=xxx
DB_HOST=localhost
DB_NAME=leaklens
DB_USER=xxx
DB_PASSWORD=xxx
DB_PORT=5432
```

### Web Chatbot .env
```env
GEMINI_API_KEY=xxx         # Same as telegram bot
DB_HOST=localhost          # Same as telegram bot
DB_NAME=leaklens          # Same as telegram bot
DB_USER=xxx               # Same as telegram bot
DB_PASSWORD=xxx           # Same as telegram bot
DB_PORT=5432              # Same as telegram bot
CHATBOT_API_PORT=9998     # New: API port
```

## 💻 Usage Examples

### Telegram Bot
```python
# User messages via Telegram
"Cari breach Indonesia"
→ Bot searches database
→ Returns formatted results

# Follow-ups work with history
"Ada lebih lanjut?"
→ Bot remembers previous context
```

### Web Chatbot
```javascript
// User messages via web UI
"Cari breach Indonesia"
→ /api/chat POST request
→ Returns JSON response
→ Component renders in React

// Follow-ups work via session_id
"Ada lebih lanjut?"
→ Session history maintained
→ Context passed in request
```

## 🚀 Performance Comparison

| Metric | Telegram | Web | Notes |
|--------|----------|-----|-------|
| Response Time | ~2-5s | ~2-5s | Dominated by Gemini API |
| Embedding Gen | ~1s | ~1s | Same Gemini API |
| DB Query | ~500ms | ~500ms | Same PostgreSQL |
| Greeting Detection | Instant | Instant | Local logic only |

## 🔄 Migration Guide

Jika ingin migrasi dari Telegram ke Web atau vice versa:

### Data Portability
- ✅ Conversation history dapat di-export/import (JSON format)
- ✅ Database queries identik, no data loss
- ✅ User preferences dapat di-transfer

### Code Reuse
- ✅ `LeakLensBot` class logic dapat di-share
- ✅ Database queries identik
- ✅ Prompt engineering sama persis
- ❌ UI layer berbeda (async handlers vs HTTP endpoints)

## 📚 Shared Documentation

- [Telegram Bot Repo](../chatbotai%20telegram/)
- [Web Chatbot API Docs](./CHATBOT_API_README.md)
- [Quick Start Guide](./CHATBOT_QUICK_START.md)

## ✨ Unique Features

### Telegram Bot Only
- Direct Telegram integration
- Push notifications
- Inline keyboards
- File sharing via Telegram

### Web Chatbot Only
- Image/Video generation capability
- Responsive web UI
- REST API accessibility
- Browser history/bookmarking
- Direct database search endpoint
- Response time tracking

## 🔮 Future Enhancements

Both platforms dapat ditingkatkan dengan:
- [ ] Caching layer (Redis)
- [ ] Advanced prompt engineering
- [ ] Multi-model support
- [ ] Analytics dashboard
- [ ] User feedback collection
- [ ] A/B testing framework
- [ ] Integration with other CTI platforms

## 📞 Questions?

Refer to source code dokumentasi:
- Telegram: `chatbotai telegram/README.md`
- Web: `webportal_leaklens/CHATBOT_API_README.md`
