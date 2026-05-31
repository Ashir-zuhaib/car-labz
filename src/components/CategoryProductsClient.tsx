import { useEffect, useState } from 'react';
import type { CategoryProductsResponse } from '../types/product';
import { getCategoryProductsWithFallback } from '../lib/api';
import ProductGrid from './ProductGrid';

interface CategoryProductsClientProps {
  category: string;
  initialData?: CategoryProductsResponse;
}

export default function CategoryProductsClient({
  category,
  initialData,
}: CategoryProductsClientProps) {
  const [data, setData] = useState<CategoryProductsResponse | null>(
    initialData ?? null,
  );
  const [page, setPage] = useState(initialData?.page ?? 0);
  const [loading, setLoading] = useState(!initialData);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialData && page === (initialData.page ?? 0)) return;

    let cancelled = false;

    async function fetchProducts() {
      setLoading(true);
      setError(null);
      const result = await getCategoryProductsWithFallback(category, page);
      if (cancelled) return;

      if (result.ok) {
        setData(result.data);
      } else {
        setError(result.error.message);
      }
      setLoading(false);
    }

    fetchProducts();
    return () => {
      cancelled = true;
    };
  }, [category, page, initialData]);

  const totalPages = data?.nbPages ?? 1;
  const currentPage = data?.page ?? page;

  return (
    <div className="space-y-8">
      {data && (data.nbHits != null || data.hitsPerPage != null) && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
          {data.nbHits != null && (
            <span>
              <strong className="text-slate-900">{data.nbHits.toLocaleString()}</strong> products
            </span>
          )}
          {data.hitsPerPage != null && (
            <span className="text-slate-400">·</span>
          )}
          {data.hitsPerPage != null && (
            <span>{data.hitsPerPage} per page</span>
          )}
          {data.nbPages != null && (
            <>
              <span className="text-slate-400">·</span>
              <span>
                Page <strong className="text-slate-900">{currentPage + 1}</strong> of{' '}
                <strong className="text-slate-900">{totalPages}</strong>
              </span>
            </>
          )}
        </div>
      )}

      <ProductGrid
        products={data?.products ?? []}
        loading={loading}
        error={error}
        emptyMessage={`No products found in "${category}".`}
      />

      {totalPages > 1 && !loading && !error && (
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={currentPage <= 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            className="btn-secondary disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-sm text-slate-600">
            Page {currentPage + 1} of {totalPages}
          </span>
          <button
            type="button"
            disabled={currentPage >= totalPages - 1}
            onClick={() => setPage((p) => p + 1)}
            className="btn-secondary disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
