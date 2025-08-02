#!/bin/bash

# MicroPony Local Daemon Startup Script

echo "🚀 Starting MicroPony Local Daemon..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js 18+ first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm not found. Please install npm first."
    exit 1
fi

# Create logs directory
mkdir -p logs

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Build the project if dist doesn't exist
if [ ! -d "dist" ]; then
    echo "🔨 Building project..."
    npm run build
fi

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo "⚠️  No .env file found. Please copy .env.example to .env and configure it."
    echo "📋 Required environment variables:"
    echo "   - SUPABASE_URL"
    echo "   - SUPABASE_SERVICE_ROLE_KEY" 
    echo "   - VERCEL_URL (or leave empty for localhost)"
    echo "   - WEBHOOK_SECRET"
    exit 1
fi

# Start the daemon
echo "👀 Starting file watcher daemon..."
npm run start

echo "✅ MicroPony daemon started successfully!"
echo "💡 Drop audio files into the 'watch' folder to create episodes"