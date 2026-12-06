@echo off
title A2 Microtech - Local Server
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Download the LTS version from https://nodejs.org then run this file again.
  pause
  exit /b 1
)
if not exist node_modules (
  echo Installing packages, please wait a few minutes...
  call npm install --no-audit --no-fund
)
echo Starting website at http://localhost:5173
call npm run dev -- --open
pause
