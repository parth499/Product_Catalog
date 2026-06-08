export interface Product {
  id: number;
  name: string;
  description: string | null;
  price: string;
  sku: string | null;
  stock: number;
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProductCreateInput {
  name: string;
  description?: string;
  price: number;
  sku?: string;
  stock?: number;
  image_url?: string;
}
