@echo off
setlocal
cd /d "%~dp0"
if not exist "serve.mjs" (
 echo Extract the entire ZIP first.
 pause
 exit /b 1
)
node -e "if(Number(process.versions.node.split('.')[0])<22)process.exit(1)"
if errorlevel 1 (
 echo For immediate offline use open RestClause-Offline.html.
 echo Please install Node.js 22 or newer from https://nodejs.org/
 pause
 exit /b 1
)
node build.mjs
if errorlevel 1 (
 pause
 exit /b 1
)
node test.mjs
if errorlevel 1 (
 pause
 exit /b 1
)
node serve.mjs --open
pause
