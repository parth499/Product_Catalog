# Product Catalog — Architecture Blueprint

## Single-tier overview

All three layers run on **one machine** during local development:

```
┌─────────────────────────────────────────────────────────────┐
│                     Your computer (single tier)              │
│  ┌──────────────┐    HTTP/JSON     ┌──────────────────────┐ │
│  │ React (Vite) │ ◄──────────────► │ FastAPI (Uvicorn)    │ │
│  │ :5173        │   REST /api/*    │ :8000                │ │
│  └──────────────┘                  └──────────┬───────────┘ │
│                                               │ SQLAlchemy  │
│                                    ┌──────────▼───────────┐ │
│                                    │ PostgreSQL :5432     │ │
│                                    │ product_catalog DB   │ │
│                                    └──────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

There is no separate app server cluster or managed cloud DB in this blueprint—everything is started locally with standard tools (Node, Python, PostgreSQL).

---

## Repository layout

```
product-catalog/
├── README.md                 # Setup & run guide (start here)
├── ARCHITECTURE.md           # This file — design reference
├── .gitignore
├── database/
│   └── schema.sql            # Table DDL + optional seed data
├── backend/
│   ├── .env.example
│   ├── requirements.txt
│   └── app/
│       ├── main.py           # FastAPI app + CORS + routers
│       ├── config.py         # Settings from environment
│       ├── database.py       # Engine, session, get_db dependency
│       ├── api/
│       │   └── products.py   # HTTP routes (thin controllers)
│       ├── models/
│       │   └── product.py    # SQLAlchemy ORM model
│       ├── schemas/
│       │   └── product.py    # Pydantic request/response DTOs
│       └── services/
│           └── product_service.py  # Business logic + DB queries
└── frontend/
    ├── .env.example
    ├── package.json
    ├── vite.config.ts        # Dev server + optional API proxy
    └── src/
        ├── main.tsx
        ├── App.tsx           # Routes
        ├── api/
        │   ├── client.ts     # Shared fetch wrapper
        │   └── products.ts   # Typed API functions
        ├── components/
        ├── pages/
        └── types/
```

**Separation of concerns**

| Layer | Responsibility |
|-------|----------------|
| `frontend/` | UI, routing, calling REST APIs |
| `backend/app/api/` | HTTP mapping, status codes, validation entry |
| `backend/app/services/` | Queries and transactions |
| `backend/app/models/` | Table mapping |
| `backend/app/schemas/` | API contracts (JSON shape) |
| `database/` | Canonical SQL schema for PostgreSQL |

---

## Database design

### Table: `products`

| Column | Type | Notes |
|--------|------|-------|
| `id` | SERIAL PK | Auto-increment primary key |
| `name` | VARCHAR(255) NOT NULL | Display name |
| `description` | TEXT | Optional long text |
| `price` | NUMERIC(10,2) | Must be ≥ 0 |
| `sku` | VARCHAR(64) UNIQUE | Optional stock-keeping unit |
| `stock` | INTEGER DEFAULT 0 | Must be ≥ 0 |
| `image_url` | VARCHAR(512) | Optional image link |
| `created_at` | TIMESTAMPTZ | Set on insert |
| `updated_at` | TIMESTAMPTZ | Updated on change |

**Storage flow**

1. **Create**: React form → `POST /api/products` → Pydantic validates → service inserts row → returns `ProductRead`.
2. **List**: `GET /api/products` → service `SELECT ... ORDER BY id LIMIT/OFFSET` → JSON array.
3. **Detail**: `GET /api/products/{id}` → single row or 404.
4. **Update** (expansion-ready): `PUT /api/products/{id}` → partial patch via `exclude_unset`.
5. **Delete** (expansion-ready): `DELETE /api/products/{id}` → 204 No Content.

Indexes: `idx_products_name` for future search/filter features.

---

## FastAPI routes

Base URL: `http://localhost:8000/api`

| Method | Path | Purpose | Success | Body |
|--------|------|---------|---------|------|
| GET | `/health` | Liveness check | 200 | `{ "status": "ok" }` |
| GET | `/products` | List products | 200 | `ProductRead[]` |
| GET | `/products/{id}` | Product detail | 200 / 404 | `ProductRead` |
| POST | `/products` | Create product | 201 | `ProductCreate` → `ProductRead` |
| PUT | `/products/{id}` | Update product | 200 / 404 | `ProductUpdate` → `ProductRead` |
| DELETE | `/products/{id}` | Remove product | 204 / 404 | — |

Query params on list: `skip` (default 0), `limit` (default 100, max 500).

Interactive docs: `http://localhost:8000/docs` (Swagger UI).

---

## Frontend ↔ API communication

1. **Base URL**: `VITE_API_BASE_URL` in `frontend/.env` (default `http://localhost:8000/api`).
2. **Client**: `src/api/client.ts` wraps `fetch` with JSON headers and error handling.
3. **Resource module**: `src/api/products.ts` exposes `fetchProducts`, `fetchProduct`, `createProduct`, etc.
4. **Pages**:
   - `/` — `ProductListPage` calls `GET /products`
   - `/products/:id` — `ProductDetailPage` calls `GET /products/{id}`
   - `/products/new` — `AddProductPage` calls `POST /products`
5. **CORS**: Backend `CORS_ORIGINS` must include `http://localhost:5173`.
6. **Optional proxy**: Vite can proxy `/api` to `:8000` so you may use relative URLs in dev.

Example request (create):

```http
POST /api/products HTTP/1.1
Host: localhost:8000
Content-Type: application/json

{
  "name": "Desk Lamp",
  "description": "LED adjustable lamp",
  "price": 39.99,
  "sku": "LAMP-100",
  "stock": 25
}
```

---

## Environment variables

### Backend (`backend/.env`)

| Variable | Example | Purpose |
|----------|---------|---------|
| `DATABASE_URL` | `postgresql://postgres:secret@localhost:5432/product_catalog` | SQLAlchemy connection |
| `CORS_ORIGINS` | `http://localhost:5173` | Allowed browser origins |
| `API_HOST` | `0.0.0.0` | Bind address |
| `API_PORT` | `8000` | Bind port |

### Frontend (`frontend/.env`)

| Variable | Example | Purpose |
|----------|---------|---------|
| `VITE_API_BASE_URL` | `http://localhost:8000/api` | API prefix for fetch |

Never commit real `.env` files; use `.env.example` as templates.

---

## Expansion paths

- **Categories**: `categories` table + `category_id` FK on `products`
- **Auth**: JWT middleware on FastAPI; protected routes for create/update/delete
- **Images**: Upload to local `static/` or S3-compatible store
- **Search**: `GET /api/products?q=` with PostgreSQL `ILIKE` or full-text search
- **Migrations**: Alembic in `backend/alembic/`
- **Single process**: Serve Vite build from FastAPI `StaticFiles` for one-port deployment
