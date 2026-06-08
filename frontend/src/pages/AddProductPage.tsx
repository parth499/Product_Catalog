import { useNavigate } from "react-router-dom";
import { createProduct } from "../api/products";
import ProductForm from "../components/ProductForm";
import type { ProductCreateInput } from "../types/product";

export default function AddProductPage() {
  const navigate = useNavigate();

  async function handleSubmit(data: ProductCreateInput) {
    const product = await createProduct(data);
    navigate(`/products/${product.id}`);
  }

  return (
    <section>
      <h2>Add New Product</h2>
      <ProductForm onSubmit={handleSubmit} submitLabel="Create Product" />
    </section>
  );
}
