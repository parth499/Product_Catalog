import { Link } from "react-router-dom";
import type { Product } from "../types/product";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <article className="product-card">
      <h2>
        <Link to={`/products/${product.id}`}>{product.name}</Link>
      </h2>
      {product.description && <p>{product.description}</p>}
      <p className="price">${Number(product.price).toFixed(2)}</p>
      <p>Stock: {product.stock}</p>
    </article>
  );
}
