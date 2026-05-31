import type {
  ApiError,
  ApiResult,
  Brand,
  BrandsResponse,
  CategoryProductsResponse,
  FeaturedProduct,
  FeaturedProductsResponse,
  Product,
} from '../types/product';

export const BASE_API =
  import.meta.env.PUBLIC_API_BASE_URL;

export const PLACEHOLDER_IMAGE = '/placeholder-product.svg';

async function safeFetch<T>(
  url: string,
  options?: RequestInit,
): Promise<ApiResult<T>> {
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        Accept: 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      const error: ApiError = {
        message: `Request failed with status ${response.status}`,
        status: response.status,
      };
      console.error('[API]', url, error);
      return { ok: false, error };
    }

    const data = (await response.json()) as T;
    return { ok: true, data };
  } catch (cause) {
    const error: ApiError = {
      message: cause instanceof Error ? cause.message : 'Network request failed',
      cause,
    };
    console.error('[API]', url, error);
    return { ok: false, error };
  }
}

export function normalizeProductImage(product: Product): string {
  if (product.thumbnail) return product.thumbnail;
  if (product.image) return product.image;
  if (product.images?.length) return product.images[0];
  return PLACEHOLDER_IMAGE;
}

export function normalizeProduct(product: Product): Product {
  return {
    ...product,
    title: product.title || product.name || 'Untitled Product',
    brand: product.brand || product.brand_name,
    thumbnail: normalizeProductImage(product),
  };
}

function normalizeProducts(products: Product[]): Product[] {
  return products.map(normalizeProduct);
}

function normalizeBrands(brands: Brand[]): Brand[] {
  return brands.map((brand) => ({
    ...brand,
    name: brand.name?.trim() || 'Unknown Brand',
    image: brand.image || PLACEHOLDER_IMAGE,
  }));
}

export async function getBrands(): Promise<ApiResult<Brand[]>> {
  const result = await safeFetch<BrandsResponse>(`${BASE_API}/brands`);
  if (!result.ok) return result;
  return {
    ok: true,
    data: normalizeBrands(result.data.brands ?? []),
  };
}

export async function getFeaturedProducts(): Promise<
  ApiResult<FeaturedProduct[]>
> {
  const result = await safeFetch<FeaturedProductsResponse>(
    `${BASE_API}/featured-products`,
  );
  if (!result.ok) return result;
  return {
    ok: true,
    data: normalizeProducts(result.data.featuredProducts ?? []),
  };
}

export async function getCategoryProducts(
  category: string,
  page = 0,
): Promise<ApiResult<CategoryProductsResponse>> {
  const result = await safeFetch<CategoryProductsResponse>(
    `${BASE_API}/category/${encodeURIComponent(category)}?page=${page}`,
  );
  if (!result.ok) return result;
  return {
    ok: true,
    data: {
      ...result.data,
      products: normalizeProducts(result.data.products ?? []),
    },
  };
}

export async function getProductsByCategory(
  category: string,
  page = 0,
): Promise<ApiResult<CategoryProductsResponse>> {
  const result = await safeFetch<CategoryProductsResponse>(
    `${BASE_API}/products/${encodeURIComponent(category)}?page=${page}`,
  );
  if (!result.ok) return result;
  return {
    ok: true,
    data: {
      ...result.data,
      products: normalizeProducts(result.data.products ?? []),
    },
  };
}

export async function getCategoryProductsWithFallback(
  category: string,
  page = 0,
): Promise<ApiResult<CategoryProductsResponse>> {
  const primary = await getCategoryProducts(category, page);
  if (primary.ok) return primary;
  return getProductsByCategory(category, page);
}

function matchesProduct(
  product: Product,
  slug?: string,
  id?: string | number,
): boolean {
  if (slug && product.slug === slug) return true;
  if (id != null && String(product.id) === String(id)) return true;
  return false;
}

async function searchCategoryProducts(
  category: string,
  slug?: string,
  id?: string | number,
): Promise<Product | null> {
  let page = 0;
  let totalPages = 1;

  while (page < totalPages) {
    const result = await getCategoryProductsWithFallback(category, page);
    if (!result.ok) break;

    totalPages = result.data.nbPages ?? 1;
    const found = result.data.products.find((product) =>
      matchesProduct(product, slug, id),
    );
    if (found) return found;
    page++;
  }

  return null;
}

export async function findProduct(options: {
  slug?: string;
  id?: string | number;
  category?: string;
}): Promise<ApiResult<Product | null>> {
  const { slug, id, category } = options;

  if (!slug && id == null) {
    return { ok: true, data: null };
  }

  const featured = await getFeaturedProducts();
  if (featured.ok) {
    const found = featured.data.find((product) =>
      matchesProduct(product, slug, id),
    );
    if (found) return { ok: true, data: found };
  }

  const categoriesToSearch = category
    ? [category.toLowerCase()]
    : ['amplifiers', 'subwoofers', 'speakers'];

  for (const cat of categoriesToSearch) {
    const found = await searchCategoryProducts(cat, slug, id);
    if (found) return { ok: true, data: found };
  }

  return { ok: true, data: null };
}

export async function buildProductCatalog(): Promise<
  { slug: string; categoryHint?: string; product: Product }[]
> {
  const catalog = new Map<string, { product: Product; categoryHint?: string }>();

  const addProduct = (product: Product, categoryHint?: string) => {
    if (!product.slug || catalog.has(product.slug)) return;
    catalog.set(product.slug, {
      product: normalizeProduct(product),
      categoryHint:
        categoryHint ||
        product.category?.toLowerCase() ||
        product.category_name?.toLowerCase(),
    });
  };

  const featured = await getFeaturedProducts();
  if (featured.ok) {
    for (const product of featured.data) {
      addProduct(product);
    }
  }

  const categories = ['amplifiers', 'subwoofers', 'speakers'];
  for (const category of categories) {
    let page = 0;
    let totalPages = 1;

    while (page < totalPages) {
      const result = await getCategoryProductsWithFallback(category, page);
      if (!result.ok) break;

      totalPages = result.data.nbPages ?? 1;
      for (const product of result.data.products) {
        addProduct(product, category);
      }
      page++;
    }
  }

  return Array.from(catalog.entries()).map(([slug, entry]) => ({
    slug,
    categoryHint: entry.categoryHint,
    product: entry.product,
  }));
}
