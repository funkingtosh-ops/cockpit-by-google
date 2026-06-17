#!/bin/bash

# TradingView Integration - Start Both Servers

set -e

echo "╔════════════════════════════════════════════════════════════╗"
echo "║   TradingView API - Full Stack Startup                     ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Node is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}✗ Node.js is not installed${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Node.js found: $(node --version)${NC}"
echo ""

# Check environment variables
if [ -z "$VITE_TRADINGVIEW_TOKEN" ] && [ ! -f ".env.local" ]; then
    echo -e "${YELLOW}⚠ Warning: VITE_TRADINGVIEW_TOKEN not found${NC}"
    echo "Please configure your .env.local file"
fi

echo "Starting services..."
echo ""

# Kill any existing processes on ports 3000 and 4000
cleanup() {
    echo ""
    echo -e "${YELLOW}Cleaning up processes...${NC}"
    lsof -ti :3000 | xargs kill -9 2>/dev/null || true
    lsof -ti :4000 | xargs kill -9 2>/dev/null || true
}

trap cleanup EXIT

# Start frontend dev server
echo -e "${GREEN}[1/2] Starting Frontend Dev Server...${NC}"
npm run dev > /tmp/frontend.log 2>&1 &
FRONTEND_PID=$!

# Wait for frontend to be ready
sleep 3

# Start backend API server
echo -e "${GREEN}[2/2] Starting Backend API Server...${NC}"
npm run api > /tmp/backend.log 2>&1 &
BACKEND_PID=$!

# Wait for backend to be ready
sleep 2

echo ""
echo "╔════════════════════════════════════════════════════════════╗"
echo "║                    Servers Started!                        ║"
echo "╠════════════════════════════════════════════════════════════╣"
echo "│ Frontend:  http://localhost:3000                           │"
echo "│ API:       http://localhost:4000                           │"
echo "│ Health:    http://localhost:4000/health                    │"
echo "╠════════════════════════════════════════════════════════════╣"
echo "│ Frontend logs: tail -f /tmp/frontend.log                   │"
echo "│ API logs:      tail -f /tmp/backend.log                    │"
echo "╠════════════════════════════════════════════════════════════╣"
echo "│ Press Ctrl+C to stop all servers                           │"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Keep the script running
wait
