#!/usr/bin/env bash
# Prépare le projet : .env avec secret aléatoire, dépendances, migration.
set -e
if [ ! -f .env ]; then
  printf 'DATABASE_URL="file:./dev.db"\nJWT_SECRET="%s"\n' "$(openssl rand -base64 32)" > .env
  echo ".env créé"
fi
npm install
npx prisma migrate dev --name init
npm run seed
echo "Prêt : npm run dev  ->  http://localhost:3000"
