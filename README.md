# CodeLedger Agency Portfolio

Rebuilt from [EdomNebiyou/portofolio](https://github.com/EdomNebiyou/portofolio) as a full agency stack.

- **Frontend:** Next.js (App Router) — ports the latest light-first studio design
- **Backend:** Express.js API
- **Database:** Neon Postgres (+ Object Storage bucket `uploads`)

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
# Neon (after `npx neon login`)
# npx neon link --project-id <id> --branch production
# npx neon deploy   # provisions buckets + pulls env into .env.local

cp backend/.env.example backend/.env   # set DATABASE_URL + SMTP; merge AWS_* from .env.local
npm --prefix backend install
npm --prefix frontend install
npm run db:migrate
npm run db:seed
npm run dev:backend
npm run dev:frontend
```

- Site: http://localhost:3000
- API: http://localhost:4000/api/health
- Database: Neon (`DATABASE_URL` in `backend/.env`)
- Object storage: private bucket `uploads` (AWS_* from `neon deploy`)

Optional local Docker Postgres remains in `docker-compose.yml` for offline use.

### Email (project inquiries)

Set these in `backend/.env`:

- `INQUIRY_TO_EMAIL` — inbox that receives inquiries (currently `ebenezerseleshi@gmail.com`)
- `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` — SMTP account used to send mail

For Gmail: enable 2FA, create an [App Password](https://myaccount.google.com/apppasswords), put it in `SMTP_PASS`.

Inquiries are sent **to** `INQUIRY_TO_EMAIL`, with the client’s address as **Reply-To** (providers block spoofing a true From: client address).

### Neon Object Storage smoke test

```bash
npm --prefix backend run test:neon-upload
```

## API

| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/projects` | Case studies / work |
| GET | `/api/process` | Delivery steps |
| GET | `/api/blueprint-items` | Blueprint picker options |
| POST | `/api/contact` | Contact inquiry |
| POST | `/api/blueprint` | Blueprint submission log |
