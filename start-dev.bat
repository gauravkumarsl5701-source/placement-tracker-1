@echo off
title Placement Preparation Tracker (Development Mode)
set "PATH=%~dp0node_runtime;C:\Program Files\nodejs;%PATH%"

echo Starting Backend Server on port 5000...
start cmd /k "cd server && node --experimental-sqlite src/index.js"

echo Starting Vite React Frontend on port 3000...
start cmd /k "cd client && npm run dev"

timeout /t 3 >nul
start "" http://localhost:3000
