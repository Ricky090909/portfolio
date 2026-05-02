# Portfolio SaaS — Rakesh Negi

Production-style portfolio with a multi-tenant RAG demo: React (Vite) + FastAPI + Qdrant + Redis + **Google Gemini**.

## Local development

### 1. Infrastructure

```bash
docker compose up -d qdrant redis
```

### 2. Backend

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env   # or cp; set GEMINI_API_KEY and JWT_SECRET
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Get an API key from [Google AI Studio](https://aistudio.google.com/apikey). Embeddings use **`gemini-embedding-001`** with **`GEMINI_EMBEDDING_DIMENSIONS=768`** (Matryoshka truncation). Chat defaults to `gemini-2.0-flash`. If you change embedding model or dimensions, **drop or recreate** the Qdrant collection (or change `QDRANT_COLLECTION`).

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://127.0.0.1:5173`. The Vite dev server proxies `/api/*` to the API (default **`http://127.0.0.1:8001`**, matching Docker). If you run **uvicorn only** on port 8000, create `frontend/.env` with `VITE_DEV_BACKEND_URL=http://127.0.0.1:8000` (see `frontend/.env.example`).

### All-in-one (API in Docker)

`docker compose` publishes the API on **host port 8001** so it does not clash with a local uvicorn still bound to `127.0.0.1:8000` (which would otherwise win for `curl http://127.0.0.1:8000/health`).

```bash
docker compose up --build
```

API: `http://127.0.0.1:8001` · Qdrant: `http://localhost:6333`

## Deployment

| Layer    | Suggested host   |
|----------|------------------|
| Frontend | Vercel           |
| Backend  | Railway          |
| Vectors  | Qdrant Cloud     |
| Cache    | Upstash Redis    |

Set `VITE_API_URL` on Vercel to your public API URL. Configure Railway with the same environment variables as `backend/.env.example`, pointing `QDRANT_URL` / `REDIS_URL` to cloud services and tightening `CORS_ORIGINS` to your Vercel domain.

## API overview

- `POST /auth/register` — JSON `{ "email", "password" }`
- `POST /auth/token` — OAuth2 form `username` (email) + `password`
- `GET /auth/me` — Bearer JWT
- `POST /upload` — multipart PDF, Bearer JWT (chunks stored in Qdrant with `user_id` metadata)
- `POST /query` — JSON `{ "query" }`, SSE stream with `sources`, `token`, `done`
