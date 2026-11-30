@echo off
title Rentora Marketplace
set PATH=D:\antigravity_scratch\node_runtime;%PATH%
cd /d D:\antigravity_scratch\rentpulse
echo ========================================================
echo   Rentora P2P Equipment Rental Marketplace
echo ========================================================
echo Starting server on http://localhost:3000 ...
npm run dev
pause
