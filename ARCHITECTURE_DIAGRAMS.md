# Architecture Diagrams - LeakLens Web Chatbot

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        USER BROWSER                                 │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │              React Web Component                             │  │
│  │           (Chatbot.tsx / Chatbot-new.tsx)                   │  │
│  │                                                              │  │
│  │  ┌─────────────────────────────────────────────────────┐   │  │
│  │  │  • Message display                                  │   │  │
│  │  │  • Input handling                                   │   │  │
│  │  │  • Session management                              │   │  │
│  │  │  • Markdown rendering                              │   │  │
│  │  │  • Performance tracking                             │   │  │
│  │  └─────────────────────────────────────────────────────┘   │  │
│  └──────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
            │
            │ HTTP/JSON (port 5173)
            │
┌───────────▼──────────────────────────────────────────────────────────┐
│                     NETWORK BOUNDARY                                  │
└───────────┬──────────────────────────────────────────────────────────┘
            │
            │ HTTP/JSON (port 9998)
            │
┌───────────▼──────────────────────────────────────────────────────────┐
│                   BACKEND SERVER (Python/Flask)                       │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │           Flask Application                                │    │
│  │     (leaklens_chatbot_api.py)                              │    │
│  │                                                            │    │
│  │  Routes (API Endpoints):                                  │    │
│  │  ├── POST /api/chat              ← Main chat endpoint     │    │
│  │  ├── POST /api/new-session       ← Session creation       │    │
│  │  ├── GET /api/chat/history/:id   ← Get history           │    │
│  │  ├── POST /api/leaks/search      ← Direct DB search      │    │
│  │  └── GET /api/health             ← Health check          │    │
│  │                                                            │    │
│  │  ┌────────────────────────────────────────────────────┐   │    │
│  │  │  LeakLensChatbot Class                             │   │    │
│  │  │                                                    │   │    │
│  │  │  • detect_language()        - Language detection  │   │    │
│  │  │  • is_greeting()            - Greeting check      │   │    │
│  │  │  • is_database_query()      - Query detection    │   │    │
│  │  │  • add_to_history()         - History mgmt       │   │    │
│  │  │  • search_similar_leaks()   - Semantic search    │   │    │
│  │  │  • search_specific_fields() - Field search       │   │    │
│  │  │  • combined_search()        - Smart search       │   │    │
│  │  │  • generate_ai_response()   - AI generation      │   │    │
│  │  │  • generate_embedding()     - Vector generation  │   │    │
│  │  │                                                    │   │    │
│  │  └────────────────────────────────────────────────────┘   │    │
│  └─────────────────────────────────────────────────────────────┘    │
│                         │                    │                       │
│            SQL (port 5432)                   │ HTTP                  │
│                         │                    │                       │
└─────────────────────────┼────────────────────┼──────────────────────┘
                          │                    │
                          │                    │
            ┌─────────────▼────────┐  ┌────────▼──────────────────┐
            │   PostgreSQL DB      │  │   Google Gemini API       │
            │   + pgvector         │  │   (AI Engine)             │
            │                      │  │                           │
            │  Tables:             │  │  • Text generation        │
            │  ├─ leak_reports     │  │  • Embedding generation   │
            │  ├─ embedding_vector │  │  • Context understanding  │
            │  └─ other CTI data   │  │                           │
            │                      │  │  Endpoint:                │
            │  Features:           │  │  generativelanguage...    │
            │  • pgvector support  │  │                           │
            │  • Semantic search   │  └───────────────────────────┘
            │  • Field indexing    │
            └──────────────────────┘
```

## Request/Response Flow

```
User Interaction Flow:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1. User Types Message
   │
   └─▶ React Component captures input
       │
       └─▶ Triggers sendMessage()

2. Create Session (first time only)
   │
   └─▶ POST /api/new-session
       │
       └─▶ Flask generates UUID
           │
           └─▶ Initializes conversation_history[session_id]
               │
               └─▶ Returns sessionId to React

3. Send Message to Chat
   │
   └─▶ POST /api/chat
       │
       ├─ Request Payload:
       │  ├─ messages: [{ role, content }]
       │  └─ sessionId: "uuid"
       │
       └─▶ Flask processes:
           │
           ├─ Detect language (ID/EN)
           │  └─ Uses langdetect
           │
           ├─ Check if greeting
           │  └─ If yes → Return greeting response
           │
           ├─ Check if database query
           │  └─ If yes → Search database:
           │     │
           │     ├─ Generate embedding
           │     │  └─ Gemini API: text → vector
           │     │
           │     ├─ Semantic search
           │     │  └─ PostgreSQL: vector similarity
           │     │
           │     └─ Field search
           │        └─ PostgreSQL: pattern matching
           │
           ├─ Generate AI response
           │  └─ Gemini API with context:
           │     ├─ Current message
           │     ├─ Conversation history
           │     ├─ Search results (if any)
           │     └─ Language preference
           │
           ├─ Add to history
           │  └─ conversation_history[session_id].append()
           │
           └─ Return Response:
              │
              └─ JSON:
                 ├─ choices[0].message.content
                 ├─ responseTimeMs (optional)
                 └─ error (if any)

4. React Renders Response
   │
   └─ Update messages state
      │
      ├─ Parse content
      ├─ Render with Markdown
      ├─ Display response time
      │
      └─ Auto-scroll to latest message
```

## Data Flow Diagram

```
Message Processing Pipeline:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

User Input: "Cari breach Indonesia"
    │
    ├─▶ [Language Detection]
    │   └─ Result: "id" (Indonesian)
    │
    ├─▶ [Greeting Check]
    │   └─ Result: false (not a greeting)
    │
    ├─▶ [Database Query Check]
    │   └─ Keywords matched: "cari", "breach", "indonesia"
    │   └─ Result: true (is a database query)
    │
    ├─▶ [Search Execution]
    │   │
    │   ├─▶ Generate Embedding
    │   │   Input: "Cari breach Indonesia"
    │   │   │
    │   │   └─▶ Gemini API
    │   │       └─ Output: [0.123, 0.456, ..., 0.789] (768-dim vector)
    │   │
    │   ├─▶ Vector Similarity Search
    │   │   Input: embedding vector
    │   │   │
    │   │   └─▶ PostgreSQL pgvector
    │   │       Query: SELECT * FROM leak_reports
    │   │              ORDER BY embedding_vector <=> ?
    │   │              LIMIT 5
    │   │   Output: [
    │   │     {
    │   │       title: "Kebocoran Data Indonesia",
    │   │       source: "Dark Forum",
    │   │       country: "ID",
    │   │       similarity: 0.87,
    │   │       ...
    │   │     },
    │   │     ...
    │   │   ]
    │   │
    │   └─▶ Field Search (fallback)
    │       Query: SELECT * FROM leak_reports
    │              WHERE LOWER(country) LIKE '%indo%'
    │              OR LOWER(title) LIKE '%breach%'
    │              LIMIT 5
    │
    ├─▶ [AI Response Generation]
    │   Input:
    │   ├─ Current message: "Cari breach Indonesia"
    │   ├─ Language: "id"
    │   ├─ History: [previous messages]
    │   └─ Search results: [5 breach reports]
    │   │
    │   └─▶ Gemini API
    │       Prompt: [system prompt with context]
    │       Output: "Saya menemukan 3 kebocoran data di Indonesia.
    │                Database [1]: ..."
    │
    ├─▶ [Store in History]
    │   conversation_history[session_id].append({
    │     'role': 'user',
    │     'message': 'Cari breach Indonesia',
    │     'timestamp': '2024-02-09T...'
    │   })
    │   conversation_history[session_id].append({
    │     'role': 'assistant',
    │     'message': '[AI response]',
    │     'timestamp': '2024-02-09T...'
    │   })
    │
    └─▶ [Return to Frontend]
        {
          "choices": [{
            "message": {
              "content": "[AI response text]"
            }
          }],
          "responseTimeMs": 8234
        }
```

## Database Schema (Simplified)

```
PostgreSQL: leaklens database
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

leak_reports table:
┌──────────────────────────────────────────────────────────────┐
│ id (INT PK)                                                  │
│ title (VARCHAR)          ← Indexed for search                │
│ source (VARCHAR)         ← Indexed for search                │
│ country (VARCHAR)        ← Indexed for search                │
│ author (VARCHAR)         ← Indexed for search                │
│ domain (VARCHAR)         ← Indexed for search                │
│ impact (VARCHAR)                                             │
│ created_at (TIMESTAMP)   ← Indexed for sorting               │
│ actor_message (TEXT)                                         │
│ reason (TEXT)                                                │
│ embedding_vector (vector(768)) ← pgvector index for semantic │
│                                   search using <=> operator  │
└──────────────────────────────────────────────────────────────┘

pgvector Operations:
┌──────────────────────────────────────────────┐
│ SELECT ... WHERE embedding_vector <=> ?      │
│ Cosine distance operator                     │
│ Returns results ordered by similarity        │
│ Extremely efficient with proper indexing     │
└──────────────────────────────────────────────┘
```

## Session Management

```
Session Lifecycle:
━━━━━━━━━━━━━━━━━━━━━━

1. Session Creation
   POST /api/new-session
        │
        └─▶ Generate UUID: "550e8400-e29b-41d4-a716-446655440000"
            │
            └─▶ Initialize: conversation_history["550e8400..."] = []
                │
                └─▶ Return sessionId to client

2. Message Exchange
   Session: "550e8400..."
   │
   ├─▶ User Message 1
   │   │
   │   └─▶ Stored in: conversation_history["550e8400..."]
   │       [
   │         {'role': 'user', 'message': '...', 'timestamp': '...'}
   │       ]
   │
   ├─▶ Assistant Response 1
   │   │
   │   └─▶ Appended to: conversation_history["550e8400..."]
   │       [
   │         {'role': 'user', 'message': '...', 'timestamp': '...'},
   │         {'role': 'assistant', 'message': '...', 'timestamp': '...'}
   │       ]
   │
   └─▶ User Message 2, 3, ... (up to 20 messages)

3. Session Retrieval
   GET /api/chat/history/550e8400-e29b-41d4-a716-446655440000
        │
        └─▶ Return: conversation_history["550e8400..."]
            [All messages with timestamps]

4. Session Cleanup
   │
   └─▶ Automatic: Keeps only last 20 messages
       │
       └─▶ Manual: Server restart clears all (use Redis for production)

Note: In-memory storage. For production, use:
  • Redis for distributed sessions
  • Database for persistence
  • TTL for automatic cleanup
```

## Search Strategy

```
Smart Search Algorithm:
━━━━━━━━━━━━━━━━━━━━━━

Input Query: "Cari ransomware Indonesia"
    │
    ▼
┌─────────────────────────────────┐
│  SEMANTIC SEARCH (Primary)      │
│                                 │
│ 1. Generate Embedding           │
│    "Cari ransomware Indonesia"  │
│    └─▶ Gemini API               │
│        └─ Output: [0.1, 0.2...] │
│                                 │
│ 2. Vector Similarity Search     │
│    PostgreSQL pgvector          │
│    SELECT ... ORDER BY <=>      │
│    LIMIT 5                       │
│                                 │
│ 3. Check Results Quality        │
│    If any similarity > 0.3:     │
│    ✅ USE SEMANTIC RESULTS      │
│    └─▶ Return to user           │
│                                 │
│    Else:                        │
│    ⚠️ LOW SIMILARITY            │
│    └─▶ Try fallback             │
└─────────────────────────────────┘
    │
    ├─ Similarity > 0.3 ✓
    │  └─ Success! Return results
    │
    └─ Similarity ≤ 0.3 ✗
       │
       ▼
   ┌─────────────────────────────────┐
   │  FIELD SEARCH (Fallback)        │
   │                                 │
   │ Search specific fields:         │
   │  1. author (relevance: 5)       │
   │  2. domain (relevance: 4)       │
   │  3. source (relevance: 3)       │
   │  4. title (relevance: 2)        │
   │  5. country (relevance: 2)      │
   │                                 │
   │ Query: SELECT ...               │
   │        WHERE LOWER(author) LIKE │
   │              OR LOWER(domain)   │
   │              OR ... etc         │
   │        ORDER BY relevance DESC  │
   │        LIMIT 5                  │
   │                                 │
   │ Return field search results     │
   └─────────────────────────────────┘

Result Confidence:
┌─────────────────────────┐
│ High Confidence         │
│ (similarity > 0.7)      │
│ ✓✓✓ Excellent Match    │
├─────────────────────────┤
│ Medium Confidence       │
│ (0.3 < similarity ≤ 0.7)│
│ ✓✓ Good Match          │
├─────────────────────────┤
│ Low Confidence          │
│ (similarity ≤ 0.3)      │
│ ✓ Possible Match (field)│
├─────────────────────────┤
│ No Result               │
│ ✗ No match found        │
└─────────────────────────┘
```

---

This architecture provides:
- **Scalability**: Modular design
- **Reliability**: Multiple search methods
- **Performance**: Indexed database + vector search
- **Maintainability**: Clear separation of concerns
- **Extensibility**: Easy to add new features
