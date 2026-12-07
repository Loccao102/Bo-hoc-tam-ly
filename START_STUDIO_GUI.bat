@echo off
title Media Factory - Local Studio GUI (Bò Học Tâm Lý / MindBull / Loc Cao)
cd /d "%~dp0apps\dashboard"
echo ============================================================
echo   MEDIA FACTORY - LOCAL STUDIO GUI (http://localhost:3000)
echo   Chia 3 kenh theo Excel · Render Audio + Remotion · Supabase
echo ============================================================
start "" http://localhost:3000
npm run dev
pause
