import { Link, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import ProductListPage from "./pages/ProductListPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import AddProductPage from "./pages/AddProductPage";

export default function App() {
  return (
    <Layout>
      <nav className="nav">
        <Link to="/">Products</Link>
        <Link to="/products/new">Add Product</Link>
      </nav>
      <Routes>
        <Route path="/" element={<ProductListPage />} />
        <Route path="/products/new" element={<AddProductPage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />
      </Routes>
    </Layout>
  );
}
