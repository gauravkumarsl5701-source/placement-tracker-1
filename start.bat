@echo off
title Placement Preparation Tracker - BIT Mesra
echo ===================================================================
echo           PLACEMENT PREPARATION TRACKER (PROJECT MO/26)
echo           B.Tech Computer Science & Engineering - Group 14
echo           Birla Institute of Technology, Mesra (Deoghar Campus)
echo ===================================================================
echo.
echo [1/2] Checking runtime environment...
set "PATH=%~dp0node_runtime;C:\Program Files\nodejs;%PATH%"

echo [2/2] Starting Unified Server & UI on http://localhost:5000 ...
start "" http://localhost:5000

cd server
node --experimental-sqlite src/index.js
pause
