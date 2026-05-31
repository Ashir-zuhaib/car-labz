import type { Product } from '../types/product';

export function getProductTitle(product: Product): string {
  return product.title || product.name || 'Untitled Product';
}

export function getProductPrice(product: Product): number | null {
  const price =
    product.retail_price ?? product.price ?? product.sale_price ?? null;
  return price != null && !Number.isNaN(Number(price)) ? Number(price) : null;
}

export function formatPrice(price: number | null): string {
  if (price == null) return 'Price unavailable';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(price);
}

export function formatRating(rating?: number | null): string | null {
  if (rating == null || Number.isNaN(Number(rating))) return null;
  return Number(rating).toFixed(1);
}

export function getProductCategory(product: Product): string | null {
  const category = product.category || product.category_name;
  return category ? category.toLowerCase() : null;
}

export function getProductUrl(product: Product): string {
  if (product.slug) {
    const category = getProductCategory(product);
    return category
      ? `/product/${product.slug}?category=${encodeURIComponent(category)}`
      : `/product/${product.slug}`;
  }
  const category = getProductCategory(product);
  const params = new URLSearchParams({ id: String(product.id) });
  if (category) params.set('category', category);
  return `/product?${params.toString()}`;
}
