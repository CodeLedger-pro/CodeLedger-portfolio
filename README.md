# CodeLedger Agency Portfolio

Rebuilt from [EdomNebiyou/portofolio](https://github.com/EdomNebiyou/portofolio) as a full agency stack.

- **Frontend:** Next.js (App Router) — ports the latest light-first studio design
- **Backend:** Express.js API
- **Database:** PostgreSQL via Docker

Original HTML snapshot: `reference/original-portfolio.html`

## Features from the source design

- Light default theme + dark mode toggle
- Live ledger hero feed
- Services bento (Odoo, custom modules, full-stack, integrations, care)
- Interactive blueprint builder → contact form
- Filterable project work
- Process timeline
- Command palette (⌘K / Ctrl+K)
- Contact + blueprint submissions saved to PostgreSQL

## Quick start

```bash
docker compose up -d
cp backend/.env.example backend/.env   # if needed
npm --prefix backend install
npm --prefix frontend install
npm run db:migrate
npm run db:seed
npm run dev:backend
npm run dev:frontend
```

- Site: http://localhost:3000
- API: http://localhost:4000/api/health
- Postgres: `localhost:5433` (`codeledger` / `codeledger` / `codeledger`)

## API

| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/projects` | Case studies / work |
| GET | `/api/process` | Delivery steps |
| GET | `/api/blueprint-items` | Blueprint picker options |
| POST | `/api/contact` | Contact inquiry |
| POST | `/api/blueprint` | Blueprint submission log |
