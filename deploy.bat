@'
@echo off
cd /d "%~dp0"
title Deploy

echo ==================================
echo        its1jun.github.io deploy
echo ==================================
echo.

git status --porcelain | findstr "." >nul
if errorlevel 1 (
  echo Nothing to deploy. No changes found.
  echo.
  pause
  exit /b
)

echo Changed files:
git status --short
echo.

set "MSG="
set /p MSG=Commit message (Enter = auto): 
if "%MSG%"=="" set "MSG=update %date% %time:~0,5%"

echo.
echo [1/3] Adding files...
git add .
echo [2/3] Committing...
git commit -m "%MSG%"
echo [3/3] Pushing to GitHub...
git push

if errorlevel 1 (
  echo.
  echo Push failed. Check the message above.
) else (
  echo.
  echo Done! The site updates in a minute or two.
)
echo.
pause
'@ | Set-Content -Encoding ascii deploy.bat