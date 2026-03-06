#!/bin/bash

# LeakLens Chatbot API Setup Script
# This script sets up the Python chatbot API service

set -e

echo "╔════════════════════════════════════════════╗"
echo "║  LeakLens Chatbot API - Setup Script       ║"
echo "╚════════════════════════════════════════════╝"
echo ""

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 not found. Please install Python 3.8 or higher."
    exit 1
fi

echo "✅ Python 3 found: $(python3 --version)"
echo ""

# Set working directory
BACKEND_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
echo "📁 Backend directory: $BACKEND_DIR"
cd "$BACKEND_DIR"

# Check if .env exists
if [ ! -f ".env" ]; then
    echo ""
    echo "⚠️  .env file not found!"
    echo "Creating template .env file..."
    cat > .env << 'EOF'
# Gemini API Configuration
GEMINI_API_KEY=your_gemini_api_key_here

# PostgreSQL Database Configuration
DB_HOST=localhost
DB_NAME=leaklens
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_PORT=5432

# Chatbot API Configuration
CHATBOT_API_PORT=9998
EOF
    echo "📄 Created .env template"
    echo "⚠️  IMPORTANT: Edit .env with your actual credentials!"
    echo ""
fi

# Install Python dependencies
echo ""
echo "📦 Installing Python dependencies..."
if [ -f "requirements-chatbot.txt" ]; then
    pip install -r requirements-chatbot.txt
    echo "✅ Dependencies installed"
else
    echo "❌ requirements-chatbot.txt not found"
    exit 1
fi

echo ""
echo "✅ Setup completed successfully!"
echo ""
echo "════════════════════════════════════════════"
echo "Next steps:"
echo "════════════════════════════════════════════"
echo ""
echo "1. Edit .env file with your credentials:"
echo "   nano .env"
echo ""
echo "2. Run the chatbot API:"
echo "   python leaklens_chatbot_api.py"
echo ""
echo "3. Or use PM2 for background service:"
echo "   pm2 start leaklens_chatbot_api.py --name 'leaklens-chatbot-api'"
echo ""
echo "4. Check health:"
echo "   curl http://localhost:9998/api/health"
echo ""
echo "════════════════════════════════════════════"
