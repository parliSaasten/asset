@echo off
setlocal
cd /d %~dp0
if not exist .env.local copy .env.example .env.local >nul
where node >nul 2>nul || (echo [ERROR] Node.js not found. Install Node.js 22 LTS first. & pause & exit /b 1)
call npm run check || (pause & exit /b 1)
if not exist node_modules call npm install || (pause & exit /b 1)
call npm run dev
