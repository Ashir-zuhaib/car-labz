import { useEffect, useState } from 'react';
import { getFeaturedProducts } from '../lib/api';
import type { Product } from '../types/product';
import ProductGrid from './ProductGrid';

interface FeaturedProductsClientProps {
  initialProducts?: Product[];
  limit?: number;
}

export default function FeaturedProductsClient({
  initialProducts,
  limit,
}: FeaturedProductsClientProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts ?? []);
  const [loading, setLoading] = useState(!initialProducts);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialProducts) return;

    let cancelled = false;

    async function fetchProducts() {
      setLoading(true);
      setError(null);
      const result = await getFeaturedProducts();
      if (cancelled) return;

      if (result.ok) {
        setProducts(result.data);
      } else {
        setError(result.error.message);
      }
      setLoading(false);
    }

    fetchProducts();
    return () => {
      cancelled = true;
    };
  }, [initialProducts]);

  const displayProducts = limit ? products.slice(0, limit) : products;

  return (
    <ProductGrid
      products={displayProducts}
      loading={loading}
      error={error}
      emptyMessage="No featured products available at this time."
    />
  );
}
