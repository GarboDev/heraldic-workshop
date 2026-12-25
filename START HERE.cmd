@echo off
rem Starts the program. The work itself is done in tools\start.ps1.
if not exist "%~dp0index.html" goto extract
if not exist "%~dp0tools\start.ps1" goto extract
start "" /min powershell -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "%~dp0tools\start.ps1"
exit /b
:extract
echo.
echo   Please extract the ZIP file first: right-click it and choose "Extract All".
echo   Then open the new folder and double-click START HERE.
echo.
pause
