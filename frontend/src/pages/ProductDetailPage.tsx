import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchProduct } from "../api/products";
import type { Product } from "../types/product";

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    fetchProduct(Number(id))
      .then(setProduct)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Product not found")
      )
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="loading">Loading…</p>;
  if (error || !product) return <p className="error">{error ?? "Not found"}</p>;

  return (
    <article className="detail">
      <p>
        <Link to="/">← Back to list</Link>
      </p>
      <h2>{product.name}</h2>
      {product.description && <p>{product.description}</p>}
      <p>
        <strong>Price:</strong> ${Number(product.price).toFixed(2)}
      </p>
      <p>
        <strong>SKU:</strong> {product.sku ?? "—"}
      </p>
      <p>
        <strong>Stock:</strong> {product.stock}
      </p>
      {product.image_url && (
        <p>
          <a href={product.image_url} target="_blank" rel="noreferrer">
            View image
          </a>
        </p>
      )}
    </article>
  );
}
