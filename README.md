# 🌿 Canopy — Daily Learning Tracker

A production-ready learning logbook platform. Learners record daily progress, view growth rings, and track monthly stats. Admins see the full cohort in real time.

**Data lives in a single Excel file**: `data/canopy_db.xlsx` (3 sheets: Learners, Logs, Categories).

---

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Build frontend
```bash
npm run build
```

### 3. Start server
```bash
npm start
```

Open → **http://localhost:3001**

---

## Development (hot reload)

Run in two terminals:

**Terminal 1 — backend:**
```bash
npm run dev:server
```

**Terminal 2 — frontend:**
```bash
npm run dev:client
```

Frontend at `http://localhost:5173` (proxies API to `:3001`)

---

## Default credentials

| Role   | Name    | PIN       |
|--------|---------|-----------|
| Admin  | Admin   | admin123  |

Learners self-register from the login page.

---

## Learning tracks (Categories)
- QA Automation
- Frontend Dev
- Backend Dev
- DevOps & Cloud
- AI & Automation

---

## Security
- PINs are bcrypt-hashed in the Excel file — never stored in plain text
- JWT tokens expire in 12 hours
- Learners can only read/write/delete their own logs
- Admin can view all, delete learners (and their logs cascade-delete)
- Learner `?learner_id=` query param is ignored — returns own logs only

---

## API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/login | — | Sign in |
| POST | /api/auth/register | — | Create account |
| GET | /api/categories | — | List tracks |
| GET | /api/logs | Learner/Admin | Own logs (admin: all) |
| POST | /api/logs | Learner | Create log entry |
| PUT | /api/logs/:id | Learner | Update own log |
| DELETE | /api/logs/:id | Learner | Delete own log |
| GET | /api/learners | Admin | All learners |
| DELETE | /api/learners/:id | Admin | Remove learner + logs |
| GET | /api/stats | Admin | Cohort stats |

---

## Database (Excel)

File: `data/canopy_db.xlsx`

**Sheet: Learners**
`id | name | category | pin_hash | role | created_at`

**Sheet: Logs**
`id | learner_id | date | topic | minutes | confidence | notes | resource | category | created_at | updated_at`

**Sheet: Categories**
`id | name | color`

You can open this in Excel at any time to inspect data.

---

## Environment variables

| Variable | Default | Description |
|----------|---------|-------------|
| PORT | 3001 | Server port |
| JWT_SECRET | canopy-secret-2024 | Change in production! |
