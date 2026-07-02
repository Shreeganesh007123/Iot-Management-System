#!/usr/bin/env bash

# Nexus IoT Device Management System Startup Script

# Color codes
GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${CYAN}====================================================${NC}"
echo -e "${CYAN}        NEXUS IoT CONTROL PORTAL STARTUP            ${NC}"
echo -e "${CYAN}====================================================${NC}"

# Check Node version
NODE_VERSION=$(node -v)
echo -e "Node version: ${GREEN}${NODE_VERSION}${NC}"

# Define cleanup function for graceful exit
cleanup() {
    echo -e "\n${YELLOW}Stopping active servers...${NC}"
    # Terminate background processes
    kill "$BACKEND_PID" 2>/dev/null
    kill "$FRONTEND_PID" 2>/dev/null
    echo -e "${GREEN}Servers stopped. Goodbye!${NC}"
    exit 0
}

# Trap Ctrl+C (SIGINT) and kill background tasks
trap cleanup SIGINT SIGTERM

# Start Backend Server
echo -e "${CYAN}[1/2] Starting SQL backend services on port 5000...${NC}"
cd backend || exit
node server.js &
BACKEND_PID=$!
cd ..

# Give the backend a moment to boot
sleep 1.5

# Check if backend successfully started
if ! kill -0 "$BACKEND_PID" 2>/dev/null; then
    echo -e "${RED}Error: Backend server failed to start.${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Backend is running! (PID: $BACKEND_PID)${NC}"

# Start Frontend Dev Server
echo -e "${CYAN}[2/2] Launching React+Vite UI on port 5173...${NC}"
cd frontend || exit
npm run dev &
FRONTEND_PID=$!
cd ..

# Give frontend a moment to boot
sleep 1.5

if ! kill -0 "$FRONTEND_PID" 2>/dev/null; then
    echo -e "${RED}Error: Frontend dev server failed to start.${NC}"
    kill "$BACKEND_PID"
    exit 1
fi
echo -e "${GREEN}✓ Frontend dev server is running! (PID: $FRONTEND_PID)${NC}"

echo -e "\n${GREEN}====================================================${NC}"
echo -e "${GREEN}        SUCCESS: NEXUS IoT PORTAL RUNNING           ${NC}"
echo -e "${GREEN}====================================================${NC}"
echo -e "👉 Portal Web UI:    ${CYAN}http://localhost:5173${NC}"
echo -e "👉 Backend Rest API: ${CYAN}https://iot-management-system.onrender.com${NC}"
echo -e "👉 Seed Credentials: ${YELLOW}admin@example.com / password123${NC}"
echo -e "===================================================="
echo -e "Press ${YELLOW}Ctrl+C${NC} to shut down both servers safely.\n"

# Wait indefinitely for background processes
wait
