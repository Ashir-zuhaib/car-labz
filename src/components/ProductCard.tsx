import { useState } from 'react';
import type { Product } from '../types/product';
import { PLACEHOLDER_IMAGE } from '../lib/api';
import { addToCart } from '../lib/cart';
import {
  formatPrice,
  formatRating,
  getProductPrice,
  getProductTitle,
  getProductUrl,
} from '../lib/product-utils';

interface ProductCardProps {
  product: Product;
  showBrand?: boolean;
  showRating?: boolean;
  onAddToCart?: (product: Product) => void;
  priority?: boolean;
}

export default function ProductCard({
  product,
  showBrand = true,
  showRating = true,
  onAddToCart,
  priority = false,
}: ProductCardProps) {
  const [imageSrc, setImageSrc] = useState(
    product.thumbnail || product.image || product.images?.[0] || PLACEHOLDER_IMAGE,
  );
  const [added, setAdded] = useState(false);

  const title = getProductTitle(product);
  const price = getProductPrice(product);
  const rating = formatRating(product.aggregateRating);
  const brand = product.brand || product.brand_name;

  const handleAddToCart = () => {
    addToCart(product);
    onAddToCart?.(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-square overflow-hidden bg-slate-100">
        <img
          src={imageSrc}
          alt={title}
          width={400}
          height={400}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="h-full w-full object-contain p-4 transition duration-300 group-hover:scale-105"
          onError={() => setImageSrc(PLACEHOLDER_IMAGE)}
        />
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {showBrand && brand && (
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-red-600">
            {brand}
          </p>
        )}

        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-slate-900 sm:text-base">
          {title}
        </h3>

        <div className="mt-3 flex items-center justify-between gap-2">
          <p
            className={`text-lg font-bold ${price != null ? 'text-slate-900' : 'text-slate-400'}`}
          >
            {formatPrice(price)}
          </p>

          {showRating && rating && (
            <div className="flex items-center gap-1 text-sm text-slate-500">
              <span className="text-amber-400">★</span>
              <span className="font-medium text-slate-700">{rating}</span>
              {product.reviewCount != null && product.reviewCount > 0 && (
                <span className="text-slate-400">({product.reviewCount})</span>
              )}
            </div>
          )}
        </div>

        <div className="mt-auto flex flex-col gap-2 pt-4 sm:flex-row">
          <a
            href={getProductUrl(product)}
            className="btn-secondary flex-1 text-center text-xs sm:text-sm"
          >
            View Details
          </a>
          <button
            type="button"
            onClick={handleAddToCart}
            className={`flex-1 rounded-lg px-4 py-2.5 text-xs font-semibold transition sm:text-sm ${
              added
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            {added ? 'Added!' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  );
}
