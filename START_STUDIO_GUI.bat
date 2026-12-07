@echo off
chcp 65001 >nul
title Media Factory - Local Studio GUI (http://localhost:3000)
cd /d "%~dp0apps\dashboard"
echo ============================================================
echo   MEDIA FACTORY - LOCAL STUDIO GUI (http://localhost:3000)
echo   Dang khoi dong server, trinh duyet se tu mo sau 3 giay...
echo ============================================================
start /b cmd /c "timeout /t 3 /nobreak >nul & start http://localhost:3000"
if exist ".next\BUILD_ID" (
  call npm run start
) else (
  call npm run dev
)
pause
