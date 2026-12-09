@echo off
cd /d "%~dp0"
node server\scripts\open-mysql.js
if errorlevel 1 pause
