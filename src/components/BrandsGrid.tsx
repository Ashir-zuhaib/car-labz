import type { Brand } from '../types/product';
import BrandCard from './BrandCard';

interface BrandsGridProps {
  brands: Brand[];
  loading?: boolean;
  error?: string | null;
}

function LoadingSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {Array.from({ length: 12 }).map((_, i) => (
        <div
          key={i}
          className="animate-pulse rounded-xl border border-slate-200 bg-white p-4"
        >
          <div className="aspect-[4/3] rounded-lg bg-slate-200" />
          <div className="mx-auto mt-4 h-4 w-2/3 rounded bg-slate-200" />
        </div>
      ))}
    </div>
  );
}

function ErrorCard({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
      <h3 className="font-semibold text-red-900">Unable to load brands</h3>
      <p className="mt-2 text-sm text-red-700">{message}</p>
      <p className="mt-2 text-sm text-red-600">Try refreshing the page.</p>
    </div>
  );
}

export default function BrandsGrid({
  brands,
  loading = false,
  error = null,
}: BrandsGridProps) {
  if (loading) return <LoadingSkeleton />;
  if (error) return <ErrorCard message={error} />;
  if (!brands.length) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-slate-600">No brands available.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {brands.map((brand) => (
        <BrandCard key={String(brand.id)} brand={brand} />
      ))}
    </div>
  );
}
