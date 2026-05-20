@echo off
title TeleCare Server
color 0A
echo ===================================================
echo    Starting TeleMedicine Local Server (Port 8080)
echo ===================================================
echo.
echo Trying Python...
python -m http.server 8080
if %errorlevel% equ 0 goto end

echo.
echo Python failed. Trying Node.js (npx)...
call npx serve -p 8080
if %errorlevel% equ 0 goto end

echo.
echo Node failed. Trying PHP...
php -S localhost:8080
if %errorlevel% equ 0 goto end

echo.
color 0C
echo ERROR: You do not have Python, Node.js, or PHP installed!
echo Please open VS Code, install "Live Server", and click "Go Live" at the bottom right.
:end
pause
