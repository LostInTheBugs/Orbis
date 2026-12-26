@echo off
cd /d "%~dp0"
if exist "runtime\node.exe" (
  "runtime\node.exe" launcher.cjs --atlas
  pause
  exit /b
)
where node.exe >nul 2>nul
if not errorlevel 1 (
  node.exe launcher.cjs --atlas
) else (
  if exist "%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe" (
    "%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe" launcher.cjs --atlas
  ) else (
    echo Node.js 22 ou plus recent est necessaire sur ce PC.
  )
)
pause
