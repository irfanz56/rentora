@echo off
title Rentora Marketplace Server
set PATH=D:\antigravity_scratch\node_runtime;%PATH%
cd /d D:\antigravity_scratch\rentpulse
echo ========================================================
echo   Rentora Marketplace (Production Server)
echo   Open in browser: http://localhost:3000 or http://127.0.0.1:3000
echo ========================================================
npm start
pause
