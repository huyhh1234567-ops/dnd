@echo off
chcp 65001 >nul
echo ================================================
echo   MỞ BROWSER TỰ ĐỘNG
echo ================================================
echo.

:: Wait a bit for server to start
timeout /t 2 /nobreak >nul

:: Open browser
start http://localhost:3001

echo [✓] Đã mở browser!
echo.
timeout /t 2 /nobreak >nul
exit
