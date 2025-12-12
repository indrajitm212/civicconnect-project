@echo off
echo Deploying Firestore Rules...
cd /d "%~dp0"
call npx firebase deploy --only firestore:rules
pause
