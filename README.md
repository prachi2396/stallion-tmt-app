# Stallion TMT Excel → DB App

## What this repo contains
- Backend (Express) that dynamically creates tables from Excel and imports rows.
- Frontend (React) to upload Excel, browse tables, add rows, and download current DB as Excel.
- Docker Compose to run Postgres, backend, frontend.

## How to run (recommended: Docker)
1. Copy your workbook into `./mnt-data/Stallion TMT Stock.xlsx` (create folder `mnt-data` in repo root).
2. Edit `backend/.env.example` if you want different DB credentials.
3. Run:

```bash
./scripts/run_local.sh
```

4. After containers come up run the bootstrap import (one-time):

```bash
# inside backend container
docker exec -it $(docker ps --filter ancestor=stallion-backend -q) npm run bootstrap
# OR run locally
node backend/src/import-bootstrap.js
```

5. Open frontend: http://localhost:3000

## Deploy
- Use any container host (Render, Railway, AWS ECS). Set `DATABASE_URL` env var to the managed Postgres connection.
