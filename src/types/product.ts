export interface Brand {
  id: string | number;
  name: string;
  image?: string | null;
}

export interface Product {
  id: string | number;
  title?: string;
  name?: string;
  brand?: string;
  brand_name?: string;
  retail_price?: number | null;
  price?: number | null;
  sale_price?: number | null;
  wholesale_price?: number | null;
  thumbnail?: string | null;
  image?: string | null;
  images?: string[] | null;
  slug?: string;
  aggregateRating?: number | null;
  reviewCount?: number | null;
  category?: string;
  category_name?: string;
  description?: string;
  meta_description?: string;
  sku?: string;
  stock?: string;
  product_url?: string;
  reviews?: ProductReview[];
}

export interface ProductReview {
  reviewId?: string;
  reviewerName?: string;
  reviewText?: string;
  rating?: number;
}

export type FeaturedProduct = Product;

export interface CategoryProductsResponse {
  products: Product[];
  nbHits?: number;
  nbPages?: number;
  page?: number;
  hitsPerPage?: number;
}

export interface BrandsResponse {
  brands: Brand[];
  total?: number;
}

export interface FeaturedProductsResponse {
  featuredProducts: FeaturedProduct[];
}

export interface ApiError {
  message: string;
  status?: number;
  cause?: unknown;
}

export interface CartItem {
  id: string | number;
  title: string;
  price: number | null;
  image: string;
  quantity: number;
  slug?: string;
  brand?: string;
}

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ApiError };
