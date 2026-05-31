import { useEffect, useState } from 'react';
import type { Product } from '../types/product';
import { findProduct, PLACEHOLDER_IMAGE } from '../lib/api';
import { addToCart } from '../lib/cart';
import {
  formatPrice,
  formatRating,
  getProductCategory,
  getProductPrice,
  getProductTitle,
} from '../lib/product-utils';

interface ProductDetailProps {
  slug?: string;
  productId?: string;
  categoryHint?: string;
  initialProduct?: Product | null;
}

export default function ProductDetail({
  slug,
  productId,
  categoryHint,
  initialProduct = null,
}: ProductDetailProps) {
  const [product, setProduct] = useState<Product | null>(initialProduct);
  const [loading, setLoading] = useState(!initialProduct);
  const [error, setError] = useState<string | null>(null);
  const [activeImage, setActiveImage] = useState(
    initialProduct?.thumbnail ||
      initialProduct?.images?.[0] ||
      PLACEHOLDER_IMAGE,
  );
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (initialProduct) {
      setProduct(initialProduct);
      setActiveImage(
        initialProduct.thumbnail ||
          initialProduct.images?.[0] ||
          PLACEHOLDER_IMAGE,
      );
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function loadProduct() {
      setLoading(true);
      setError(null);

      const result = await findProduct({
        slug,
        id: productId,
        category: categoryHint,
      });

      if (cancelled) return;

      if (!result.ok) {
        setError(result.error.message);
      } else if (!result.data) {
        setError('Product not found.');
      } else {
        setProduct(result.data);
        setActiveImage(
          result.data.thumbnail ||
            result.data.images?.[0] ||
            PLACEHOLDER_IMAGE,
        );
      }

      setLoading(false);
    }

    loadProduct();
    return () => {
      cancelled = true;
    };
  }, [slug, productId, categoryHint, initialProduct]);

  if (loading) {
    return (
      <div className="animate-pulse space-y-8 lg:grid lg:grid-cols-2 lg:gap-10 lg:space-y-0">
        <div className="aspect-square rounded-2xl bg-slate-200" />
        <div className="space-y-4">
          <div className="h-4 w-24 rounded bg-slate-200" />
          <div className="h-8 w-3/4 rounded bg-slate-200" />
          <div className="h-6 w-32 rounded bg-slate-200" />
          <div className="h-24 w-full rounded bg-slate-200" />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center">
        <h2 className="text-xl font-semibold text-red-900">Product unavailable</h2>
        <p className="mt-2 text-red-700">{error || 'This product could not be loaded.'}</p>
        <a href="/featured-products" className="btn-primary mt-6 inline-flex">
          Browse Products
        </a>
      </div>
    );
  }

  const title = getProductTitle(product);
  const price = getProductPrice(product);
  const rating = formatRating(product.aggregateRating);
  const brand = product.brand || product.brand_name;
  const category = getProductCategory(product);
  const galleryImages = [
    ...new Set(
      [product.thumbnail, ...(product.images ?? [])].filter(Boolean) as string[],
    ),
  ];

  const handleAddToCart = () => {
    addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="space-y-8">
      <nav className="text-sm text-slate-500">
        <a href="/" className="hover:text-red-600">
          Home
        </a>
        {category && (
          <>
            <span className="mx-2">/</span>
            <a
              href={`/category/${category}`}
              className="hover:text-red-600 capitalize"
            >
              {category}
            </a>
          </>
        )}
        <span className="mx-2">/</span>
        <span className="text-slate-700">{title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div>
          <div className="aspect-square overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <img
              src={activeImage}
              alt={title}
              className="h-full w-full object-contain"
              onError={() => setActiveImage(PLACEHOLDER_IMAGE)}
            />
          </div>

          {galleryImages.length > 1 && (
            <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
              {galleryImages.map((image) => (
                <button
                  key={image}
                  type="button"
                  onClick={() => setActiveImage(image)}
                  className={`aspect-square overflow-hidden rounded-lg border bg-white p-2 transition ${
                    activeImage === image
                      ? 'border-red-600 ring-2 ring-red-100'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <img
                    src={image}
                    alt=""
                    className="h-full w-full object-contain"
                    onError={(event) => {
                      event.currentTarget.src = PLACEHOLDER_IMAGE;
                    }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          {brand && (
            <p className="text-sm font-semibold uppercase tracking-wide text-red-600">
              {brand}
            </p>
          )}

          <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
            {title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-4">
            <p className="text-3xl font-bold text-slate-900">{formatPrice(price)}</p>
            {rating && (
              <div className="flex items-center gap-1 text-sm text-slate-600">
                <span className="text-amber-400">★</span>
                <span className="font-semibold">{rating}</span>
                {product.reviewCount != null && product.reviewCount > 0 && (
                  <span>({product.reviewCount} reviews)</span>
                )}
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleAddToCart}
              className={`btn-primary px-8 py-3 ${
                added ? 'bg-emerald-600 hover:bg-emerald-600' : ''
              }`}
            >
              {added ? 'Added to Cart!' : 'Add to Cart'}
            </button>
            {category && (
              <a href={`/category/${category}`} className="btn-secondary px-8 py-3">
                Back to {category}
              </a>
            )}
          </div>

          <dl className="mt-8 grid gap-3 rounded-xl border border-slate-200 bg-white p-5 text-sm">
            {product.sku && (
              <div className="grid grid-cols-[100px_1fr] gap-2">
                <dt className="font-medium text-slate-500">SKU</dt>
                <dd className="text-slate-900">{product.sku}</dd>
              </div>
            )}
            {category && (
              <div className="grid grid-cols-[100px_1fr] gap-2">
                <dt className="font-medium text-slate-500">Category</dt>
                <dd className="capitalize text-slate-900">{category}</dd>
              </div>
            )}
            {product.stock && (
              <div className="grid grid-cols-[100px_1fr] gap-2">
                <dt className="font-medium text-slate-500">Availability</dt>
                <dd className="capitalize text-slate-900">
                  {product.stock.replace(/_/g, ' ')}
                </dd>
              </div>
            )}
          </dl>

          {(product.description || product.meta_description) && (
            <div className="mt-8">
              <h2 className="text-lg font-semibold text-slate-900">Description</h2>
              <p className="mt-3 leading-relaxed text-slate-600">
                {product.description || product.meta_description}
              </p>
            </div>
          )}

          {product.reviews && product.reviews.length > 0 && (
            <div className="mt-8">
              <h2 className="text-lg font-semibold text-slate-900">Reviews</h2>
              <div className="mt-4 space-y-4">
                {product.reviews.map((review) => (
                  <article
                    key={review.reviewId || review.reviewerName}
                    className="rounded-xl border border-slate-200 bg-white p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-medium text-slate-900">
                        {review.reviewerName || 'Customer'}
                      </p>
                      {review.rating != null && (
                        <p className="text-sm text-amber-500">
                          {'★'.repeat(Math.round(review.rating))}
                        </p>
                      )}
                    </div>
                    {review.reviewText && (
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {review.reviewText}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
