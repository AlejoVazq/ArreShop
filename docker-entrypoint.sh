#!/bin/sh
set -e
echo "Aplicando migraciones…"
npx prisma migrate deploy
echo "Cargando planes y superadmin…"
npx tsx prisma/seed.ts || true
exec node server.js
