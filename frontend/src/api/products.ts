import request from "./client";
import type { Product, ProductCreateInput } from "../types/product";

export function fetchProducts(skip = 0, limit = 100): Promise<Product[]> {
  return request<Product[]>(`/products?skip=${skip}&limit=${limit}`);
}

export function fetchProduct(id: number): Promise<Product> {
  return request<Product>(`/products/${id}`);
}

export function createProduct(data: ProductCreateInput): Promise<Product> {
  return request<Product>("/products", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateProduct(
  id: number,
  data: Partial<ProductCreateInput>
): Promise<Product> {
  return request<Product>(`/products/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deleteProduct(id: number): Promise<void> {
  return request<void>(`/products/${id}`, { method: "DELETE" });
}
