#!/bin/bash

# Local Development Setup Script for PMPTrackr Frontend

echo "🚀 Setting up PMPTrackr Frontend for Local Development"

# Check if .env.local exists
if [ ! -f .env.local ]; then
    echo "📝 Creating .env.local file..."
    cat > .env.local << EOF
# Local Development Environment
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000

# Development Settings
NODE_ENV=development
NEXT_PUBLIC_APP_ENV=local

# Optional: Override other settings
# NEXT_PUBLIC_APP_NAME=PMPTrackr Local
# NEXT_PUBLIC_DEBUG=true
EOF
    echo "✅ .env.local created successfully"
else
    echo "✅ .env.local already exists"
fi

# Check if backend is running
echo "🔍 Checking if backend is accessible..."
if curl -s http://127.0.0.1:8000/health > /dev/null 2>&1; then
    echo "✅ Backend is accessible at http://127.0.0.1:8000"
else
    echo "⚠️  Warning: Backend at http://127.0.0.1:8000 is not accessible"
    echo "   Make sure your backend is running and accessible"
fi

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
else
    echo "✅ Dependencies already installed"
fi

echo ""
echo "🎯 Local development setup complete!"
echo ""
echo "Next steps:"
echo "1. Make sure your backend is running at http://127.0.0.1:8000"
echo "2. Run 'npm run dev' to start the frontend"
echo "3. Open http://localhost:3000 in your browser"
echo ""
echo "Environment variables:"
echo "   API Base URL: http://127.0.0.1:8000"
echo "   Frontend URL: http://localhost:3000"
echo ""
