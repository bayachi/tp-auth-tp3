@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo === 1/4 Installation des dependances ===
call npm install || goto :err
echo === 2/4 Creation de la base de donnees ===
call npx prisma migrate deploy || goto :err
echo === 3/4 Comptes de test ===
call npm run seed || goto :err
echo === 4/4 Demarrage : http://localhost:3000 ===
start "" http://localhost:3000/login
call npm run dev
goto :eof
:err
echo.
echo ERREUR : copiez le message ci-dessus et envoyez-le.
pause
