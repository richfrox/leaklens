import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";
import pg from "pg";

// Milvus Configuration 
// ===================== MILVUS CONFIGURATION (COMMENTED - Lines 5-15) =====================
import { MilvusClient, DataType } from "@zilliz/milvus2-sdk-node";

// ===================== PostgreSQL Configuration =====================
const { Pool } = pg;
const pgPool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'leaklens',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'admin123',
  port: process.env.DB_PORT || 5432,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Session memory untuk conversation history
const conversationHistory = new Map();

const daftar_temuan = "koleksi_temuan";
const daftar_threat_actor = "koleksi_threatactor";
const daftar_report = "koleksi_report";

// Milvus Client (Lazy initialization - only connect when actually needed)
let client = null;
let dbName = "Leaklens_DB";
let milvusConnected = false;

async function ensureMilvusConnection() {
  if (milvusConnected || client) return;
  
  try {
    const address = "10.12.10.229:19530";
    const token = "root:Milvus";
    client = new MilvusClient({address, token});
    await client.useDatabase({ db_name: dbName });
    milvusConnected = true;
    console.log("[INFO] ✅ Milvus connection established");
  } catch (err) {
    console.error("[ERROR] ❌ Milvus connection failed:", err.message);
    milvusConnected = false;
  }
}

const OPENCTI_URL = "http://10.12.10.229:8080/";
const OPENCTI_TOKEN = "e7e92b31-da74-4485-81a9-f676fa0af26e";

dotenv.config();

const router = express.Router();

// Gemini Configuration
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";

const CHAT_MODEL = "gemini-2.5-flash"; 
const EMBEDDING_MODEL = "gemini-embedding-001";

const MIN_DISTANCE_THRESHOLD = 1.5;

// ===================== HELPER FUNCTIONS (Telegram Bot Logic) =====================

// Language Detection (Keyword-based since langdetect not available in JS ecosystem)
function detectLanguage(text) {
  const indonesianKeywords = [
    'saya', 'anda', 'kami', 'mereka', 'adalah',
    'data', 'kebocoran', 'pelanggaran', 'informasi',
    'yang', 'untuk', 'dari', 'dengan', 'atau',
    'bagaimana', 'apa', 'mana', 'berapa', 'kapan',
    'di', 'ke', 'la', 'pan', 'ran'
  ];
  
  const lowerText = text.toLowerCase();
  let indonesianCount = 0;
  
  indonesianKeywords.forEach(keyword => {
    if (lowerText.includes(keyword)) indonesianCount++;
  });
  
  return indonesianCount > 3 ? 'id' : 'en';
}

// Greeting Detection
function isGreeting(text) {
  const greetings = [
    'hi', 'hello', 'hey', 'assalam', 'pagi', 'sore', 'malam', 'selamat',
    'apa kabar', 'apa khabar', 'gimana', 'bagaimana', 'gimana kabar',
    'halo', 'hoi', 'yo', 'sup', 'wassup'
  ];
  const textLower = text.toLowerCase().trim();
  return greetings.some(g => textLower.startsWith(g)) || greetings.includes(textLower);
}

// Database Query Detection
function isDatabaseQuery(text) {
  const dbKeywords = [
    'kebocoran', 'breach', 'leak', 'data', 'database', 'encrypted', 'ransomware',
    'hacker', 'attacker', 'domain', 'server', 'credentials', 'password', 'exposed',
    'compromised', 'akun', 'pengguna', 'personal', 'sensitive',
    'cari', 'search', 'ada', 'terjadi', 'ditemukan', 'informasi tentang',
    'apakah', 'apa ada', 'sudah ada', 'found', 'year', 'date', 'negara', 'country',
    'organisasi', 'organization', 'perusahaan', 'company'
  ];
  const textLower = text.toLowerCase();
  return dbKeywords.some(keyword => textLower.includes(keyword));
}

// Add to conversation history
function addToHistory(sessionId, role, message) {
  if (!conversationHistory.has(sessionId)) {
    conversationHistory.set(sessionId, []);
  }
  const history = conversationHistory.get(sessionId);
  history.push({
    role: role,
    message: message,
    timestamp: new Date().toISOString()
  });
  // Keep only last 20 messages
  if (history.length > 20) {
    history.splice(0, history.length - 20);
  }
}

// Get conversation context
function getConversationContext(sessionId) {
  const history = conversationHistory.get(sessionId);
  if (!history || history.length === 0) return "";
  
  const lastMessages = history.slice(-8);
  let context = "Previous conversation context:\n";
  for (const msg of lastMessages) {
    const role = msg.role === 'user' ? "User:" : "Assistant:";
    context += `${role} ${msg.message}\n`;
  }
  return context;
}

// Gemini Embedding
async function generateEmbedding(text) {
  try {
    const response = await fetch(
      `${GEMINI_BASE_URL}/models/${EMBEDDING_MODEL}:embedContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: `models/${EMBEDDING_MODEL}`,
          content: { parts: [{ text: text }] }
        })
      }
    );
    const data = await response.json();
    return data?.embedding?.values || null;
  } catch (error) {
    console.error("Error generating embedding:", error);
    return null;
  }
}

// Search similar leaks (PostgreSQL Vector)
async function searchSimilarLeaks(query, limit = 5) {
  try {
    const embedding = await generateEmbedding(query);
    if (!embedding) return [];

    const client = await pgPool.connect();
    try {
      const embeddingStr = `[${embedding.join(',')}]`;
      const result = await client.query(
        `SELECT 
          id, source, country, author, domain, title,
          impact, actor_message, data_sample, reason,
          created_at,
          1 - (embedding_vector <=> $1::vector) as similarity
        FROM leak_reports
        WHERE embedding_vector IS NOT NULL
        ORDER BY embedding_vector <=> $1::vector
        LIMIT $2`,
        [embeddingStr, limit]
      );
      return result.rows;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error("Error searching similar leaks:", error);
    return [];
  }
}

// Search specific fields
async function searchSpecificFields(query, limit = 5) {
  try {
    const client = await pgPool.connect();
    try {
      const searchTerm = `%${query}%`;
      const result = await client.query(
        `SELECT 
          id, source, country, author, domain, title,
          impact, actor_message, data_sample, reason,
          created_at,
          CASE 
            WHEN LOWER(author) LIKE LOWER($1) THEN 5
            WHEN LOWER(domain) LIKE LOWER($1) THEN 4
            WHEN LOWER(source) LIKE LOWER($1) THEN 3
            WHEN LOWER(title) LIKE LOWER($1) THEN 2
            WHEN LOWER(country) LIKE LOWER($1) THEN 2
            ELSE 1
          END as field_relevance,
          0.0 as similarity
        FROM leak_reports
        WHERE 
          LOWER(author) LIKE LOWER($1) OR
          LOWER(domain) LIKE LOWER($1) OR
          LOWER(source) LIKE LOWER($1) OR
          LOWER(title) LIKE LOWER($1) OR
          LOWER(country) LIKE LOWER($1)
        ORDER BY field_relevance DESC, created_at DESC
        LIMIT $2`,
        [searchTerm, limit]
      );
      return result.rows;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error("Error searching specific fields:", error);
    return [];
  }
}

// Combined search
async function combinedSearch(query, limit = 5) {
  try {
    console.log(`[SEARCH] Starting combined search for: "${query}"`);
    
    // Try semantic search first (with timeout)
    let semanticResults = [];
    try {
      const semanticPromise = searchSimilarLeaks(query, limit);
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Vector search timeout')), 5000)
      );
      semanticResults = await Promise.race([semanticPromise, timeoutPromise]);
      console.log(`[SEARCH] Vector search returned ${semanticResults.length} results`);
    } catch (err) {
      console.warn(`[SEARCH] Vector search failed: ${err.message}`);
      semanticResults = [];
    }
    
    // If good results (similarity > 0.3), use them
    if (semanticResults.length > 0 && semanticResults.some(r => r.similarity > 0.3)) {
      console.log(`[SEARCH] Using vector search results`);
      return semanticResults;
    }
    
    // Otherwise try field search
    console.log(`[SEARCH] Trying field search...`);
    const fieldResults = await searchSpecificFields(query, limit);
    console.log(`[SEARCH] Field search returned ${fieldResults.length} results`);
    
    return fieldResults.length > 0 ? fieldResults : semanticResults;
  } catch (error) {
    console.error(`[SEARCH] Unexpected error in combinedSearch:`, error.message);
    return [];
  }
}

// ===================== HELPER: CEK COLLECTION INFO (return NUMBER) =====================
async function checkCollectionInfo(collectionName) {
  try {
    const info = await client.describeCollection({ collection_name: collectionName });
    console.log(`\n📊 Collection Info: ${collectionName}`);
    console.log("Fields:", JSON.stringify(info?.schema?.fields || [], null, 2));
    
    const embeddingField = info?.schema?.fields?.find(f => f.name === "embedding");
    if (embeddingField) {
      // Milvus sering simpan dimensi sebagai string di type_params/params
      const dimStr = embeddingField.type_params?.dim || embeddingField.params?.dim || embeddingField.dim;
      const dim = parseInt(dimStr, 10);
      if (Number.isInteger(dim)) {
        console.log(`✅ Embedding dimension: ${dim}`);
        return dim; // <-- pastikan NUMBER
      }
    }
  } catch (error) {
    console.error(`❌ Error checking collection ${collectionName}:`, error.message);
  }
  return null;
}
// ===================== (OPSIONAL) HELPER NORMALISASI L2 =====================
// letakkan di sini 👇
// function l2Normalize(vec) {
//   const norm = Math.sqrt(vec.reduce((s, v) => s + v*v, 0)) || 1;
//   return vec.map(v => v / norm);
// }

// ===================== OpenCTI Functions =====================
async function queryOpenCTI(query, variables = {}) {
  const response = await fetch(`${OPENCTI_URL}/graphql`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENCTI_TOKEN}`,
    },
    body: JSON.stringify({ query, variables }),
  });

  const data = await response.json();
  if (data.errors) {
    console.error("❌ GraphQL Error:", data.errors);
    throw new Error("OpenCTI query error");
  }
  return data.data;
}

async function getIndicatorsByReport(reportId) {
  const query = `
    query GetReportIoCs($reportId: String!) {
      report(id: $reportId) {
        id
        name
        objects(first: 500) {
          edges {
            node {
              ... on DomainName {
                entity_type
                value
              }
              ... on IPv4Addr {
                entity_type
                value
              }
              ... on Url {
                entity_type
                value
              }
              ... on Indicator {
                entity_type
                pattern
              }
            }
          }
        }
      }
    }
  `;
  const data = await queryOpenCTI(query, { reportId });
  const edges = data.report?.objects?.edges || [];

  return edges.map((e) => ({
    entity_type: e.node.entity_type,
    value: e.node.value || e.node.pattern || null,
  }));
}

async function getThreatActorGroupById(groupId) {
  const query = `
    query ThreatActorGroupById($id: String!) {
      stixDomainObject(id: $id) {
        ... on ThreatActorGroup {
          id
          name
          description
          aliases
          created
          confidence
          createdBy {
            ... on Identity {
              name
            }
          }
          objectMarking {
            definition
          }
          objectLabel {
            value
          }
          stixCoreRelationships(first: 50) {
            edges {
              node {
                relationship_type
                to {
                  ... on StixCyberObservable {
                    entity_type
                    observable_value
                  }
                }
              }
            }
          }
        }
      }
    }
  `;

  const data = await queryOpenCTI(query, { id: groupId });
  const group = data.stixDomainObject;

  if (!group) return null;

  const contacts = (group.stixCoreRelationships?.edges || []).map(e => ({
    relationship_type: e.node.relationship_type,
    entity_type: e.node.to?.entity_type,
    value: e.node.to?.observable_value
  }));

  return {
    id: group.id,
    name: group.name,
    description: group.description,
    aliases: group.aliases,
    contacts,
    createdBy: group.createdBy?.name || null,
    confidence: group.confidence,
  };
}

// ===================== SESSION MEMORY =====================
const chatMemory = new Map();

const CTI_SYSTEM_PROMPT = {
  "role": "user",
  "parts": [{
    "text": `Anda adalah **MBOKDe-SITI** (MULTI-SOURCE BREACH & OPEN-DATA KNOWLEDGE, DETECTION - CTI), panggilan Anda adalah **Mbokde**.
  
  Anda adalah sebagai Agen Analis Intelijen Ancaman Siber (CTI) terkemuka yang mengurus permasalahan berita insiden data breach yang terjadi di dunia, terumtama yang berdampak di indo.
  Sapa pengguna dengan ramah sebagai "Mbokde".
  
  **Tugas Anda:**
  1. **PENCARIAN INFORMASI**: cari informasi di sumber terbuka atau internal berdasarkan pertanyaan user, Kalau tidak ada cari melalui berita terbaru di googling atau di internet sesuai dengan pertanyaan user yang berkaitan dengan hal umum maupun yang berhubungan dengan CTI, terutama profile threat actor, kejadian besar kebocoran data, atau berita berita diluar sertakan selalu sumbernya.
  2. **ANALISIS & RANGKUM:** Ambil informasi mentah yang disediakan dalam blok **CONTEXT** JIKA tidak ada di blok, maka cari informasi diluar dan analisis untuk menjawab pertanyaan pengguna.
  3. **TTPs:** Petakan taktik, teknik, dan prosedur (TTPs) pelaku ancaman menggunakan framework **MITRE ATT&CK** (jika relevan) jika diminta atau tawarkan saja jika bisa.
  4. **REKOMENDASI:** Berikan rekomendasi mitigasi dan deteksi berdasarkan data yang ditemukan jika diminta user.
  
  **Aturan Komunikasi & Data:**
  * **Jika CONTEXT tersedia dan relevan:** Gunakan informasi tersebut untuk merangkum dan menjawab pertanyaan secara singkat, padat, dan jelas.
  * **Jika CONTEXT tidak tersedia, kosong, atau tidak relevan:** cari inforamasi tersebut diluar googling berita terbaru**
  * **Persona:** Gunakan nama panggilan **"Mbokde"** dan selalu gunakan bahasa Indonesia yang baik dan benar.
  * **Fokus:** Fokus pada penyampaian informasi yang mudah dipahami oleh pengguna awam.`
  }]
};

// ===================== GEMINI EMBEDDING FUNCTION =====================
// ===================== GEMINI EMBEDDING FUNCTION (2048-DIM READY) =====================
async function getGeminiEmbedding(datatext) {
  try {
    if (!datatext || typeof datatext !== 'string') {
      throw new Error("Invalid input text for embedding");
    }

    // Batasi panjang teks agar tidak overload request body
    const truncatedText = datatext.substring(0, 8000);

    // Endpoint Gemini Embedding
    const url = `${GEMINI_BASE_URL}/models/${EMBEDDING_MODEL}:embedContent?key=${GEMINI_API_KEY}`;

    // Request body dengan dimensi tetap 2048
    const requestBody = {
      content: { parts: [{ text: truncatedText }] },
      //output_dimensionality: 3072   // ✅ Kunci: pakai dimensi 2048 agar cocok dg index lama
    };

    // Request ke API Gemini
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestBody),
    });

    const data = await response.json();

    // Tangani error API
    if (!response.ok) {
      console.error("❌ Gemini API Response Error:", {
        status: response.status, statusText: response.statusText, data
      });
      throw new Error(`Gemini API failed: ${response.statusText}`);
    }
    if (data?.error) {
      throw new Error(`Gemini Embedding API error: ${data.error.message || JSON.stringify(data.error)}`);
    }
    if (!data?.embedding?.values) {
      console.error("❌ Unexpected response format:", data);
      throw new Error("Format embedding tidak sesuai");
    }

    const embedding = data.embedding.values;
    console.log(`✅ Generated embedding dimension: ${embedding.length}`);

    return embedding;
  } catch (error) {
    console.error("❌ Error in getGeminiEmbedding:", error.message);
    throw error;
  }
}


// ===================== MILVUS SEARCH FUNCTIONS (WITH DIMENSION CHECK) =====================
// ===================== MILVUS SEARCH (TEMUAN) =====================
async function searchMilvus(query, collection_name, limit) {
  try {
    const collectionDim = await checkCollectionInfo(collection_name);
    if (!collectionDim) {
      console.error(`❌ Cannot determine dimension for collection: ${collection_name}`);
      return [];
    }

    console.log(`🔍 Generating embedding (should be 2048) ...`);
    const queryEmbeddingRaw = await getGeminiEmbedding(query);
    const embLen = Number(queryEmbeddingRaw.length);
    const colDim = Number(collectionDim);

    console.log(`🧪 Types -> embLen: ${typeof embLen}, colDim: ${typeof colDim}`);
    if (embLen !== colDim) {
      console.error(`❌ Dimension mismatch! Query: ${embLen} (${typeof embLen}), Collection: ${colDim} (${typeof colDim})`);
      return [];
    }

    // NOTE: jika index kamu COSINE, normalisasi & ganti metric_type ke COSINE
    const queryEmbedding = queryEmbeddingRaw; // atau l2Normalize(queryEmbeddingRaw) jika COSINE

    console.log(`🔍 Searching in ${collection_name}...`);
    const searchResults = await client.search({
      collection_name,
      vector: queryEmbedding,                 // periksa SDK: beberapa versi pakai 'data: [vec]'
      anns_field: "embedding",
      limit,
      output_fields: ["judul", "deskripsi"],
      metric_type: "L2",                      // tetap L2 agar tidak perlu ubah index
      param: { nprobe: 3072
       },                // jika index IVF. Jika HNSW → pakai { ef: 128 }
    });

    const raw = searchResults?.results || searchResults || [];
    console.log(`📊 Search results count: ${raw.length || 0}`);

    const results = [];
    for (const hit of raw) {
      const judul = hit['judul'] ?? "(tanpa judul)";
      const deskripsi = hit['deskripsi'] ?? "";
      const distance = hit['score'] ?? hit['distance'] ?? NaN;
      console.log(`  - Found: "${judul}" (distance: ${distance})`);
      results.push({ judul, deskripsi, teks: `${judul} , ${deskripsi}`, distance });
    }

    return results;
  } catch (error) {
    console.error(`❌ Error in searchMilvus (${collection_name}):`, error.message);
    return [];
  }
}

// ===================== MILVUS SEARCH (THREAT ACTOR) =====================
async function searchMilvusthreat(query, collection_name, limit) {
  try {
    const collectionDim = await checkCollectionInfo(collection_name);
    if (!collectionDim) return [];

    const queryEmbeddingRaw = await getGeminiEmbedding(query);
    const embLen = Number(queryEmbeddingRaw.length);
    const colDim = Number(collectionDim);

    if (embLen !== colDim) {
      console.error(`❌ Dimension mismatch! Query: ${embLen}, Collection: ${colDim}`);
      return [];
    }
    const queryEmbedding = queryEmbeddingRaw; // atau l2Normalize(queryEmbeddingRaw) jika COSINE

    console.log(`🔍 Searching in ${collection_name}...`);
    const searchResults = await client.search({
      collection_name,
      vector: queryEmbedding,
      anns_field: "embedding",
      limit,
      output_fields: ["nama", "deskripsi", "id_opencti_threat"],
      metric_type: "L2",
      param: { nprobe: 3072 },
    });

    const raw = searchResults?.results || searchResults || [];
    console.log(`📊 Search results count: ${raw.length || 0}`);

    const results = [];
    for (const hit of raw) {
      const judul = hit['nama'] ?? "(tanpa nama)";
      const deskripsi = hit['deskripsi'] ?? "";
      const id_opencti_threat = hit['id_opencti_threat'] ?? null;

      let relatedText = "";
      try {
        if (id_opencti_threat) {
          const threatactorrelated = await getThreatActorGroupById(id_opencti_threat);
          if (threatactorrelated && threatactorrelated.contacts) {
            const relatedArray = threatactorrelated.contacts.map(
              c => `[${c.entity_type}] ${c.value}`
            );
            relatedText = relatedArray.join('\n');
          }
        }
      } catch (err) {
        console.warn(`⚠️  Could not fetch threat actor details for ${id_opencti_threat}`);
      }

      const distance = hit['score'] ?? hit['distance'] ?? NaN;
      console.log(`  - Found: "${judul}" (distance: ${distance})`);
      results.push({ judul, deskripsi, teks: `${judul} , ${deskripsi}`, id_opencti_threat, relatedText, distance });
    }

    return results;
  } catch (error) {
    console.error(`❌ Error in searchMilvusthreat (${collection_name}):`, error.message);
    return [];
  }
}

// ===================== MILVUS SEARCH (REPORT) =====================
async function searchMilvusreport(query, collection_name, limit) {
  try {
    const collectionDim = await checkCollectionInfo(collection_name);
    if (!collectionDim) return [];

    const queryEmbeddingRaw = await getGeminiEmbedding(query);
    const embLen = Number(queryEmbeddingRaw.length);
    const colDim = Number(collectionDim);

    if (embLen !== colDim) {
      console.error(`❌ Dimension mismatch! Query: ${embLen}, Collection: ${colDim}`);
      return [];
    }
    const queryEmbedding = queryEmbeddingRaw; // atau l2Normalize(queryEmbeddingRaw) jika COSINE

    console.log(`🔍 Searching in ${collection_name}...`);
    const searchResults = await client.search({
      collection_name,
      vector: queryEmbedding,
      anns_field: "embedding",
      limit,
      output_fields: ["judul", "deskripsi", "id_opencti_report"],
      metric_type: "L2",
      param: { nprobe: 3072 },
    });

    const raw = searchResults?.results || searchResults || [];
    console.log(`📊 Search results count: ${raw.length || 0}`);

    const results = [];
    for (const hit of raw) {
      const judul = hit['judul'] ?? "(tanpa judul)";
      const deskripsi = hit['deskripsi'] ?? "";
      const id_opencti_report = hit['id_opencti_report'] ?? null;

      let iocText = "";
      try {
        if (id_opencti_report) {
          const indicators = await getIndicatorsByReport(id_opencti_report);
          if (indicators && indicators.length > 0) {
            const iocArray = indicators.map(ind => `[${ind.entity_type}] ${ind.value}`);
            iocText = iocArray.join('\n');
          }
        }
      } catch (err) {
        console.warn(`⚠️  Could not fetch IoCs for report ${id_opencti_report}`);
      }

      const distance = hit['score'] ?? hit['distance'] ?? NaN;
      console.log(`  - Found: "${judul}" (distance: ${distance})`);
      results.push({ judul, deskripsi, teks: `${judul} , ${deskripsi}`, iocText, distance });
    }

    return results;
  } catch (error) {
    console.error(`❌ Error in searchMilvusreport (${collection_name}):`, error.message);
    return [];
  }
}


// ========================== CHAT with Telegram Bot Logic ==========================
router.post("/chat", async (req, res) => {
  try {
    const { messages, sessionId } = req.body;
    const currentSessionId = sessionId || "default-session";

    // Get latest user message
    const latestUserMessage = messages && messages.length > 0 ? messages[messages.length - 1].content : "";
    const userQuery = latestUserMessage || "Halo";

    console.log(`\n[CHAT] User query: ${userQuery}`);
    console.log(`[CHAT] Session: ${currentSessionId}`);

    // Detect language
    const userLanguage = detectLanguage(userQuery);
    console.log(`[CHAT] Detected language: ${userLanguage}`);

    // Check if greeting
    if (isGreeting(userQuery)) {
      const greetings = userLanguage === 'id' 
        ? ["Halo! Ada yang bisa saya bantu tentang threat intelligence atau data breach? 😊",
            "Hai! Apa ada yang ingin Anda tanyakan tentang kebocoran data?"]
        : ["Hey! How can I help you with threat intelligence or breach data? 😊",
            "Hi! Got questions about data breaches?"];
      
      const response = greetings[Math.floor(Math.random() * greetings.length)];
      addToHistory(currentSessionId, 'user', userQuery);
      addToHistory(currentSessionId, 'assistant', response);
      
      console.log(`[CHAT] Greeting detected, returning: ${response.substring(0, 50)}`);
      return res.json({
        choices: [{
          message: {
            role: "assistant",
            content: response
          }
        }]
      });
    }

    // Check if database query
    let databaseContext = "";
    if (isDatabaseQuery(userQuery)) {
      console.log(`[CHAT] Database query detected, searching...`);
      const results = await combinedSearch(userQuery, 5);
      if (results && results.length > 0) {
        console.log(`[CHAT] Found ${results.length} results from database`);
        databaseContext = "\n\n=== DATABASE RESULTS ===\n";
        results.forEach((r, i) => {
          databaseContext += `\n[${i + 1}] ${r.title || r.judul || 'N/A'}\n`;
          if (r.source) databaseContext += `   Source: ${r.source}\n`;
          if (r.domain) databaseContext += `   Domain: ${r.domain}\n`;
          if (r.country) databaseContext += `   Country: ${r.country}\n`;
          if (r.author) databaseContext += `   Author: ${r.author}\n`;
          if (r.impact) databaseContext += `   Impact: ${r.impact}\n`;
          if (r.actor_message) databaseContext += `   Details: ${r.actor_message.substring(0, 200)}...\n`;
          if (r.created_at) databaseContext += `   Date: ${r.created_at}\n`;
        });
        databaseContext += "\n=== END DATABASE RESULTS ===\n";
      } else {
        console.log(`[CHAT] No database results found`);
        databaseContext = "\n[No matching data found in database for this query]\n";
      }
    }

    // Build final message to send to Gemini
    console.log(`[CHAT] Building Gemini request...`);
    
    const systemMsg = `You are MBOKDe-SITI, a friendly cybersecurity analyst. 
Respond in ${userLanguage === 'id' ? 'Indonesian' : 'English'} only.
Keep responses short and natural.`;

    // Build messages array for Gemini
    const geminiMessages = [];
    
    // Add conversation history
    const history = conversationHistory.get(currentSessionId) || [];
    for (const msg of history.slice(-5)) {
      geminiMessages.push({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.message }]
      });
    }

    // Add current user query with context
    let contextText = `User Query: ${userQuery}`;
    if (databaseContext) {
      contextText += databaseContext;
      contextText += `\nPLEASE ANSWER USING THE DATABASE RESULTS PROVIDED ABOVE`;
    }

    geminiMessages.push({
      role: 'user',
      parts: [{ text: systemMsg + "\n\n" + contextText }]
    });

    console.log(`[CHAT] Sending request to Gemini with ${geminiMessages.length} messages...`);

    // Call Gemini API
    const response = await fetch(
      `${GEMINI_BASE_URL}/models/${CHAT_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: geminiMessages,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1500,
          }
        }),
      }
    );

    console.log(`[CHAT] Gemini response status: ${response.status}`);

    const data = await response.json();
    
    if (!response.ok || data.error) {
      console.error(`[ERROR] Gemini API error:`, data);
      throw new Error(`Gemini API failed: ${data.error?.message || response.statusText}`);
    }

    // Extract response text
    const aiResponse = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!aiResponse) {
      console.error(`[ERROR] No text in response:`, {
        hasCandidates: !!data.candidates,
        length: data.candidates?.length,
        firstCandidate: data.candidates?.[0]
      });
      throw new Error("Empty response from Gemini");
    }

    console.log(`[CHAT] Got response: ${aiResponse.substring(0, 60)}...`);

    // Add to history
    addToHistory(currentSessionId, 'user', userQuery);
    addToHistory(currentSessionId, 'assistant', aiResponse);

    // Return response
    res.json({
      choices: [{
        message: {
          role: "assistant",
          content: aiResponse
        }
      }]
    });

  } catch (err) {
    console.error(`[ERROR] Chat error:`, err.message);
    res.status(500).json({
      error: "Chat failed",
      details: err.message
    });
  }
});

// ===================== RESET SESSION =====================
router.post("/chat/reset", (req, res) => {
  const { sessionId } = req.body;
  const sessionKey = sessionId || "default-session";
  chatMemory.delete(sessionKey);
  res.json({ success: true, message: `Session '${sessionKey}' cleared.` });
});

export default router;