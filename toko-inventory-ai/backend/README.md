# Backend - Toko Inventory AI

Setup

1. Copy `.env.example` to `.env` and set `DATABASE_URL`, `JWT_SECRET`, `OLLAMA_URL`.
2. Install deps: `npm install`
3. Create DB: `npm run db:create`
4. Run tables migration: `npm run db:migrate`
5. Seed admin: `npm run db:seed` (creates admin@toko.com / admin123)
6. Dev: `npm run dev`

API: server runs on `process.env.PORT` (default 4000)
