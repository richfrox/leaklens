#!/bin/bash

# LeakLens Chatbot API - Start Script
# Starts the chatbot API service

BACKEND_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$BACKEND_DIR"

echo "🚀 Starting LeakLens Chatbot API..."
echo ""

# Check if .env exists
if [ ! -f ".env" ]; then
    echo "❌ .env file not found!"
    echo "Please run setup-chatbot-api.sh first"
    exit 1
fi

# Check required environment variables
if grep -q "your_gemini_api_key_here" ".env"; then
    echo "⚠️  WARNING: GEMINI_API_KEY not configured in .env"
    echo "The chatbot will not work without a valid API key"
    echo ""
fi

if grep -q "your_db_" ".env"; then
    echo "⚠️  WARNING: Database credentials not configured in .env"
    echo "Database queries will fail until credentials are set"
    echo ""
fi

# Start service - check if using PM2 or direct Python
if command -v pm2 &> /dev/null; then
    echo "📦 Using PM2 to start service..."
    pm2 start leaklens_chatbot_api.py --name "leaklens-chatbot-api" --interpreter python3
    pm2 logs "leaklens-chatbot-api"
else
    echo "🐍 Starting with Python directly (not using PM2)..."
    echo "For production, consider using PM2: npm install -g pm2"
    echo ""
    python3 leaklens_chatbot_api.py
fi
