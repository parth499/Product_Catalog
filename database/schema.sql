-- Product Catalog — PostgreSQL schema
-- Run once after creating the database (see README).

CREATE TABLE IF NOT EXISTS products (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(255) NOT NULL,
    description TEXT,
    price       NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    sku         VARCHAR(64) UNIQUE,
    stock       INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    image_url   VARCHAR(512),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_name ON products (name);

-- Sample data (optional — remove in production)
INSERT INTO products (name, description, price, sku, stock, image_url) VALUES
    ('Wireless Mouse', 'Ergonomic wireless mouse with USB receiver', 29.99, 'WM-001', 150, NULL),
    ('Mechanical Keyboard', 'RGB mechanical keyboard, Cherry MX switches', 89.99, 'KB-002', 75, NULL),
    ('USB-C Hub', '7-in-1 USB-C hub with HDMI and SD card reader', 45.00, 'HUB-003', 200, NULL)
ON CONFLICT (sku) DO NOTHING;
