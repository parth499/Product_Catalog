import { FormEvent, useState } from "react";
import type { ProductCreateInput } from "../types/product";

interface ProductFormProps {
  onSubmit: (data: ProductCreateInput) => Promise<void>;
  submitLabel?: string;
}

const initialState: ProductCreateInput = {
  name: "",
  description: "",
  price: 0,
  sku: "",
  stock: 0,
  image_url: "",
};

export default function ProductForm({
  onSubmit,
  submitLabel = "Save Product",
}: ProductFormProps) {
  const [form, setForm] = useState<ProductCreateInput>(initialState);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await onSubmit({
        ...form,
        description: form.description || undefined,
        sku: form.sku || undefined,
        image_url: form.image_url || undefined,
      });
      setForm(initialState);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <label>
        Name *
        <input
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
      </label>
      <label>
        Description
        <textarea
          rows={3}
          value={form.description ?? ""}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
      </label>
      <label>
        Price *
        <input
          type="number"
          step="0.01"
          min="0"
          required
          value={form.price}
          onChange={(e) =>
            setForm({ ...form, price: parseFloat(e.target.value) || 0 })
          }
        />
      </label>
      <label>
        SKU
        <input
          value={form.sku ?? ""}
          onChange={(e) => setForm({ ...form, sku: e.target.value })}
        />
      </label>
      <label>
        Stock
        <input
          type="number"
          min="0"
          value={form.stock ?? 0}
          onChange={(e) =>
            setForm({ ...form, stock: parseInt(e.target.value, 10) || 0 })
          }
        />
      </label>
      <label>
        Image URL
        <input
          type="url"
          value={form.image_url ?? ""}
          onChange={(e) => setForm({ ...form, image_url: e.target.value })}
        />
      </label>
      {error && <p className="error">{error}</p>}
      <button type="submit" disabled={saving}>
        {saving ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
