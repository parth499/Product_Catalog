# Product Catalog — Single-Tier Web Application

A beginner-friendly **Product Catalog** that runs entirely on your machine: **React** frontend, **FastAPI** backend, and **PostgreSQL** database. Browse products, view details, and add new items.

For architecture diagrams, API tables, and expansion notes, see [ARCHITECTURE.md](./ARCHITECTURE.md).

---

## What you will run locally

| Component | Technology | Default URL |
|-----------|------------|-------------|
| Frontend | React + Vite | http://localhost:5173 |
| Backend | FastAPI + Uvicorn | http://localhost:8000 |
| API docs | Swagger UI | http://localhost:8000/docs |
| Database | PostgreSQL | localhost:5432 |

---

## Prerequisites

Install these before you begin:

1. **Node.js 18+** — [https://nodejs.org](https://nodejs.org) (`node -v`)
2. **Python 3.11+** — [https://python.org](https://python.org) (`python --version`)
3. **PostgreSQL 14+** — [https://www.postgresql.org/download/](https://www.postgresql.org/download/)

On Windows, PostgreSQL installs `psql` and a service you can start from **Services** or pgAdmin.

---

## Project structure

```
product-catalog/
├── database/schema.sql    # Create tables + sample products
├── backend/               # FastAPI application
└── frontend/              # React application
```

---

## Step 1 — PostgreSQL setup

### 1.1 Start PostgreSQL

Ensure the PostgreSQL service is running (Windows: Services → `postgresql-x64-...` → Start).

### 1.2 Create database and user

Open **SQL Shell (psql)** or any PostgreSQL client and run:

```sql
CREATE DATABASE product_catalog;
```

Use your existing `postgres` superuser, or create a dedicated user:

```sql
CREATE USER catalog_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE product_catalog TO catalog_user;
```

### 1.3 Apply the schema

From the project root (`product-catalog/`), run:

**Windows (PowerShell):**

```powershell
psql -U postgres -d product_catalog -f database\schema.sql
```

**macOS / Linux:**

```bash
psql -U postgres -d product_catalog -f database/schema.sql
```

You should see `CREATE TABLE` and optional `INSERT` messages. Verify:

```sql
\c product_catalog
SELECT id, name, price FROM products;
```

---

## Step 2 — Backend setup (FastAPI)

### 2.1 Open a terminal in `backend/`

```powershell
cd backend
```

### 2.2 Create a virtual environment

**Windows:**

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

**macOS / Linux:**

```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 2.3 Install dependencies

```bash
pip install -r requirements.txt
```

### 2.4 Configure environment variables

Copy the example file and edit it with your PostgreSQL password:

**Windows:**

```powershell
copy .env.example .env
```

**macOS / Linux:**

```bash
cp .env.example .env
```

Edit `backend/.env`:

```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/product_catalog
CORS_ORIGINS=http://localhost:5173
API_HOST=0.0.0.0
API_PORT=8000
```

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | Full PostgreSQL connection string |
| `CORS_ORIGINS` | Frontend origin(s), comma-separated |
| `API_HOST` / `API_PORT` | Where Uvicorn listens |

### 2.5 Start the API server

From `backend/` with the virtual environment active:

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Test in a browser:

- Health: http://localhost:8000/api/health
- Products: http://localhost:8000/api/products
- Docs: http://localhost:8000/docs

Leave this terminal open.

---

## Step 3 — Frontend setup (React)

Open a **second terminal** in `frontend/`.

### 3.1 Install dependencies

```bash
npm install
```

### 3.2 Configure environment variables

```powershell
copy .env.example .env
```

Edit `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

This must match where FastAPI is running.

### 3.3 Start the dev server

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

---

## Using the application

1. **Browse** — Home page lists all products from the database.
2. **View details** — Click a product name to see full information.
3. **Add product** — Use **Add Product** in the nav, fill the form, submit. You are redirected to the new product’s detail page.

---

## API reference (quick)

All routes are under `/api`.

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Server health check |
| GET | `/products` | List products (`?skip=0&limit=100`) |
| GET | `/products/{id}` | Single product |
| POST | `/products` | Create product (JSON body) |
| PUT | `/products/{id}` | Update product |
| DELETE | `/products/{id}` | Delete product |

**Create product example** (curl):

```bash
curl -X POST http://localhost:8000/api/products \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Notebook\",\"price\":12.50,\"stock\":100}"
```

The React app uses the same endpoints via `fetch` in `frontend/src/api/products.ts`.

---

## How the frontend talks to the backend

```
ProductListPage  →  fetchProducts()  →  GET  /api/products
ProductDetailPage → fetchProduct(id) → GET  /api/products/{id}
AddProductPage   →  createProduct()  →  POST /api/products
```

1. Browser sends HTTP request to `VITE_API_BASE_URL`.
2. FastAPI validates JSON with Pydantic schemas.
3. Service layer runs SQLAlchemy queries against PostgreSQL.
4. JSON response is rendered in React components.

CORS must allow `http://localhost:5173` (set in `backend/.env`).

---

## Troubleshooting

| Problem | Likely cause | Fix |
|---------|--------------|-----|
| `connection refused` to DB | PostgreSQL not running | Start PostgreSQL service |
| `password authentication failed` | Wrong `DATABASE_URL` | Update `backend/.env` |
| Empty product list | Schema not applied | Run `database/schema.sql` |
| CORS error in browser | Origin mismatch | Set `CORS_ORIGINS=http://localhost:5173` |
| `Failed to fetch` from UI | Backend not running | Start Uvicorn on port 8000 |
| Port 5173 in use | Another Vite app | Stop other dev server or change Vite port |

---

## Stopping the app

1. Press `Ctrl+C` in the frontend terminal.
2. Press `Ctrl+C` in the backend terminal.
3. PostgreSQL can keep running for other projects.

---

## Next steps (optional expansion)

- Add product edit/delete UI (API already supports PUT/DELETE)
- Add Alembic migrations for schema changes
- Serve frontend build from FastAPI for a single-port setup
- Add categories, authentication, or image uploads

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the full blueprint.

---

## License

MIT — use and modify freely for learning and projects.
