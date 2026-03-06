"""
LeakLens Chatbot API
Web service that mirrors telegram_bot.py functionality for web interface
Provides HTTP endpoints for chatbot functionality with database integration
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import logging
import json
from datetime import datetime
from dotenv import load_dotenv
import google.generativeai as genai
import psycopg2
from psycopg2.extras import RealDictCursor
from langdetect import detect, LangDetectException
import uuid

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    level=logging.INFO
)
logger = logging.getLogger(__name__)

# Initialize Flask app
app = Flask(__name__)
CORS(app)

# Configure Gemini API
genai.configure(api_key=os.getenv('GEMINI_API_KEY'))

# Database configuration
DB_CONFIG = {
    'host': os.getenv('DB_HOST', 'localhost'),
    'database': os.getenv('DB_NAME', 'leaklens'),
    'user': os.getenv('DB_USER'),
    'password': os.getenv('DB_PASSWORD'),
    'port': os.getenv('DB_PORT', '5432')
}

# Store conversation history in memory (in production, use Redis or database)
conversation_history = {}

class LeakLensChatbot:
    """Main chatbot logic class"""
    
    def __init__(self):
        self.model = genai.GenerativeModel('gemini-2.0-flash-exp')
        self.conversation_history = {}
    
    def detect_language(self, text: str) -> str:
        """Detect if text is Indonesian or English"""
        try:
            lang = detect(text)
            return 'id' if lang == 'id' else 'en'
        except:
            return 'en'
    
    def is_greeting(self, text: str) -> bool:
        """Check if message is just a greeting"""
        greetings = [
            'hi', 'hello', 'hey', 'assalam', 'pagi', 'sore', 'malam', 'selamat',
            'apa kabar', 'apa khabar', 'gimana', 'bagaimana', 'gimana kabar',
            'halo', 'hoi', 'yo', 'sup', 'wassup', 'ada', 'apa', 'apa ada'
        ]
        text_lower = text.lower().strip()
        return any(text_lower.startswith(g) for g in greetings) or text_lower in greetings
    
    def is_database_query(self, text: str) -> bool:
        """Check if message is likely a database/leak search query"""
        db_keywords = [
            'kebocoran', 'breach', 'leak', 'data', 'database', 'encrypted', 'ransomware',
            'hacker', 'attacker', 'domain', 'server', 'credentials', 'password', 'exposed',
            'compromised', 'akun', 'pengguna', 'personal', 'sensitive',
            'cari', 'search', 'ada', 'terjadi', 'ditemukan', 'informasi tentang',
            'apakah', 'apa ada', 'sudah ada', 'found', 'year', 'date', 'negara', 'country',
            'organisasi', 'organization', 'perusahaan', 'company', 'indonesia', 'inggris'
        ]
        text_lower = text.lower()
        return any(keyword in text_lower for keyword in db_keywords)
    
    def add_to_history(self, session_id: str, role: str, message: str):
        """Add message to conversation history"""
        if session_id not in self.conversation_history:
            self.conversation_history[session_id] = []
        self.conversation_history[session_id].append({
            'role': role,
            'message': message,
            'timestamp': datetime.now().isoformat()
        })
        # Keep only last 20 messages to avoid context bloat
        if len(self.conversation_history[session_id]) > 20:
            self.conversation_history[session_id] = self.conversation_history[session_id][-20:]
    
    def get_conversation_context(self, session_id: str) -> str:
        """Get formatted conversation history for context"""
        if session_id not in self.conversation_history or not self.conversation_history[session_id]:
            return ""
        
        history = self.conversation_history[session_id][-8:]  # Last 8 messages
        context = "Previous conversation context:\n"
        for msg in history:
            role = "User:" if msg['role'] == 'user' else "Assistant:"
            context += f"{role} {msg['message']}\n"
        return context
    
    def get_db_connection(self):
        """Create database connection"""
        try:
            return psycopg2.connect(**DB_CONFIG)
        except Exception as e:
            logger.error(f"Database connection error: {e}")
            return None
    
    def generate_embedding(self, text: str) -> list:
        """Generate embedding vector for given text using Gemini"""
        try:
            result = genai.embed_content(
                model="models/gemini-embedding-001",
                content=text,
                task_type="retrieval_query"
            )
            return result['embedding']
        except Exception as e:
            logger.error(f"Error generating embedding: {e}")
            return None
    
    def search_similar_leaks(self, query: str, limit: int = 5) -> list:
        """Search for similar leak reports using vector similarity"""
        try:
            query_embedding = self.generate_embedding(query)
            if not query_embedding:
                return []
            
            embedding_str = '[' + ','.join(map(str, query_embedding)) + ']'
            
            conn = self.get_db_connection()
            if not conn:
                return []
            
            cursor = conn.cursor(cursor_factory=RealDictCursor)
            
            query_sql = """
                SELECT 
                    id, source, country, author, domain, title,
                    impact, actor_message, data_sample, reason,
                    created_at,
                    1 - (embedding_vector <=> %s::vector) as similarity
                FROM leak_reports
                WHERE embedding_vector IS NOT NULL
                ORDER BY embedding_vector <=> %s::vector
                LIMIT %s
            """
            
            cursor.execute(query_sql, (embedding_str, embedding_str, limit))
            results = cursor.fetchall()
            
            cursor.close()
            conn.close()
            
            return results
            
        except Exception as e:
            logger.error(f"Error searching database: {e}")
            return []
    
    def search_specific_fields(self, query: str, limit: int = 5) -> list:
        """Search for leaks using specific field matching"""
        try:
            conn = self.get_db_connection()
            if not conn:
                return []
            
            cursor = conn.cursor(cursor_factory=RealDictCursor)
            
            search_term = f"%{query}%"
            
            query_sql = """
                SELECT 
                    id, source, country, author, domain, title,
                    impact, actor_message, data_sample, reason,
                    created_at,
                    CASE 
                        WHEN LOWER(author) LIKE LOWER(%s) THEN 5
                        WHEN LOWER(domain) LIKE LOWER(%s) THEN 4
                        WHEN LOWER(source) LIKE LOWER(%s) THEN 3
                        WHEN LOWER(title) LIKE LOWER(%s) THEN 2
                        WHEN LOWER(country) LIKE LOWER(%s) THEN 2
                        ELSE 1
                    END as field_relevance,
                    0.0 as similarity
                FROM leak_reports
                WHERE 
                    LOWER(author) LIKE LOWER(%s) OR
                    LOWER(domain) LIKE LOWER(%s) OR
                    LOWER(source) LIKE LOWER(%s) OR
                    LOWER(title) LIKE LOWER(%s) OR
                    LOWER(country) LIKE LOWER(%s)
                ORDER BY field_relevance DESC, created_at DESC
                LIMIT %s
            """
            
            cursor.execute(query_sql, (
                search_term, search_term, search_term, search_term, search_term,
                search_term, search_term, search_term, search_term, search_term,
                limit
            ))
            results = cursor.fetchall()
            
            cursor.close()
            conn.close()
            
            return results
            
        except Exception as e:
            logger.error(f"Error searching specific fields: {e}")
            return []
    
    def combined_search(self, query: str, limit: int = 5) -> list:
        """Combined search: semantic + field-specific"""
        # First try semantic search
        semantic_results = self.search_similar_leaks(query, limit=limit)
        
        # If we got good results, use them
        if semantic_results and any(r.get('similarity', 0) > 0.3 for r in semantic_results):
            return semantic_results
        
        # Otherwise, try field-specific search
        field_results = self.search_specific_fields(query, limit=limit)
        
        return field_results if field_results else semantic_results
    
    def format_leak_result(self, leak: dict) -> str:
        """Format leak report for display"""
        result = f"📌 **{leak.get('title', 'Leak Report')}** ({leak.get('country', 'Unknown')})\n"
        result += f"Source: {leak.get('source', 'N/A')} | Domain: {leak.get('domain', 'N/A')}\n"
        result += f"Impact: {leak.get('impact', 'N/A')} | Date: {leak.get('created_at', 'N/A')}\n"
        return result
    
    async def generate_ai_response(self, user_query: str, context_leaks: list, session_id: str, is_greeting: bool = False, language: str = 'en') -> str:
        """Generate AI response with context"""
        try:
            if is_greeting:
                # Simple greeting response
                if language == 'id':
                    greetings = [
                        "Halo! Ada yang bisa saya bantu tentang threat intelligence atau data breach? 😊",
                        "Hai! Apa ada yang ingin Anda tanyakan tentang kebocoran data?",
                        "Pagi! Siap membantu mencari informasi tentang data breach.",
                    ]
                else:
                    greetings = [
                        "Hey! How can I help you with threat intelligence or breach information? 😊",
                        "Hi! Got any questions about data leaks or security breaches?",
                        "Hello! Ready to help you search for threat intel data.",
                    ]
                import random
                response = random.choice(greetings)
                self.add_to_history(session_id, 'user', user_query)
                self.add_to_history(session_id, 'assistant', response)
                return response
            
            # Get conversation context
            conversation_context = self.get_conversation_context(session_id)
            
            # Format breach context
            context_text = ""
            if context_leaks:
                context_text = "Retrieved Breach Data:\n"
                for i, leak in enumerate(context_leaks, 1):
                    context_text += f"\n[{i}] Title: {leak.get('title', 'N/A')}\n"
                    context_text += f"    Source: {leak.get('source', 'N/A')} | Country: {leak.get('country', 'N/A')}\n"
                    context_text += f"    Domain: {leak.get('domain', 'N/A')} | Impact: {leak.get('impact', 'N/A')}\n"
                    context_text += f"    Date: {leak.get('created_at', 'N/A')} | Similarity: {leak.get('similarity', 0):.0%}\n"
                    
                    if leak.get('actor_message'):
                        context_text += f"    Actor Message: {leak['actor_message'][:200]}\n"
                    if leak.get('reason'):
                        context_text += f"    Reason: {leak['reason'][:150]}\n"
            else:
                context_text = "No matching breach data found in database."
            
            # Create prompt
            response_lang = 'Indonesian' if language == 'id' else 'English'
            prompt = f"""{conversation_context}

Current User Message: {user_query}

{context_text}

---

You are LeakLensBot, a friendly but professional cybersecurity analyst AI assistant.

**Style:**
- Be NATURAL and CONVERSATIONAL - maintain continuity with previous conversation
- Keep it SHORT unless the user specifically asks for details
- Match the user's language ({response_lang}) - respond entirely in {response_lang}
- Be helpful but not overwhelming

**Behavior Rules:**
1. **Follow-up responses**: If user just says "yes", "ok", "sure", understand it refers to your previous offer
2. **Specific field/name search**: When searching for authors, domains, sources, or specific names:
   - If data is found: DO USE IT - confidently present the findings
   - Match the exact terms the user asked about
3. **Specific breach search**: Use the retrieved data to answer directly
   - If data found: Highlight KEY findings
   - If no data: Be honest, suggest how to refine the search
4. **Maintain context**: Remember what you discussed previously

**Important Notes:**
- ALWAYS use the returned database data confidently if results were found
- Never say "I haven't found" if the system returned results
- Keep responses concise and natural

Answer naturally and use the returned database data confidently:"""

            # Generate response
            response = self.model.generate_content(prompt)
            response_text = response.text
            
            # Add to history
            self.add_to_history(session_id, 'user', user_query)
            self.add_to_history(session_id, 'assistant', response_text)
            
            return response_text
            
        except Exception as e:
            logger.error(f"Error generating AI response: {e}")
            lang = 'id' if language == 'id' else 'en'
            return "Maaf, ada error saat memproses. Coba lagi?" if lang == 'id' else "Sorry, something went wrong. Try again?"


# Initialize chatbot
chatbot = LeakLensChatbot()


# ==================== API ENDPOINTS ====================

@app.route('/api/chat', methods=['POST'])
def chat_endpoint():
    """Main chat endpoint"""
    try:
        data = request.json
        user_message = data.get('messages', [])[-1].get('content', '') if data.get('messages') else ''
        session_id = data.get('sessionId', 'default')
        
        if not user_message:
            return jsonify({'error': 'No message provided'}), 400
        
        # Detect language
        user_language = chatbot.detect_language(user_message)
        
        # Check if greeting
        if chatbot.is_greeting(user_message):
            import asyncio
            response = asyncio.run(chatbot.generate_ai_response(
                user_message,
                [],
                session_id,
                is_greeting=True,
                language=user_language
            ))
            return jsonify({
                'choices': [{
                    'message': {
                        'content': response
                    }
                }]
            })
        
        # Search database if relevant
        similar_leaks = []
        if chatbot.is_database_query(user_message):
            similar_leaks = chatbot.combined_search(user_message, limit=5)
        
        # Generate response
        import asyncio
        ai_response = asyncio.run(chatbot.generate_ai_response(
            user_message,
            similar_leaks,
            session_id,
            is_greeting=False,
            language=user_language
        ))
        
        return jsonify({
            'choices': [{
                'message': {
                    'content': ai_response
                }
            }]
        })
        
    except Exception as e:
        logger.error(f"Chat endpoint error: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/chat/history/<session_id>', methods=['GET'])
def get_chat_history(session_id):
    """Get conversation history for a session"""
    try:
        history = chatbot.conversation_history.get(session_id, [])
        return jsonify({'history': history})
    except Exception as e:
        logger.error(f"Error getting history: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/leaks/search', methods=['POST'])
def search_leaks():
    """Search for leaks in database"""
    try:
        data = request.json
        query = data.get('query', '')
        limit = data.get('limit', 5)
        
        if not query:
            return jsonify({'error': 'No query provided'}), 400
        
        # Try combined search
        results = chatbot.combined_search(query, limit=limit)
        
        # Convert to JSON-serializable format
        json_results = []
        for leak in results:
            json_results.append({
                'id': leak.get('id'),
                'title': leak.get('title'),
                'source': leak.get('source'),
                'country': leak.get('country'),
                'author': leak.get('author'),
                'domain': leak.get('domain'),
                'impact': leak.get('impact'),
                'created_at': str(leak.get('created_at')) if leak.get('created_at') else None,
                'similarity': float(leak.get('similarity', 0)) if leak.get('similarity') else 0,
                'actor_message': leak.get('actor_message'),
                'reason': leak.get('reason'),
            })
        
        return jsonify({
            'results': json_results,
            'count': len(json_results)
        })
        
    except Exception as e:
        logger.error(f"Search endpoint error: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'ok', 'service': 'LeakLens Chatbot API'})


@app.route('/api/new-session', methods=['POST'])
def create_session():
    """Create a new chat session"""
    try:
        session_id = str(uuid.uuid4())
        chatbot.conversation_history[session_id] = []
        return jsonify({'sessionId': session_id})
    except Exception as e:
        logger.error(f"Error creating session: {e}")
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    port = int(os.getenv('CHATBOT_API_PORT', 9998))
    logger.info(f"LeakLens Chatbot API starting on port {port}")
    app.run(host='0.0.0.0', port=port, debug=False)
