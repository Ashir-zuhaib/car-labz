import { useState } from 'react';
import type { Brand } from '../types/product';
import { PLACEHOLDER_IMAGE } from '../lib/api';

interface BrandCardProps {
  brand: Brand;
}

export default function BrandCard({ brand }: BrandCardProps) {
  const [imageSrc, setImageSrc] = useState(brand.image || PLACEHOLDER_IMAGE);

  return (
    <article className="group flex flex-col items-center rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-6">
      <div className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-lg bg-slate-50 p-4">
        <img
          src={imageSrc}
          alt={brand.name}
          loading="lazy"
          className="max-h-full max-w-full object-contain transition duration-300 group-hover:scale-105"
          onError={() => setImageSrc(PLACEHOLDER_IMAGE)}
        />
      </div>
      <h3 className="mt-4 text-center text-sm font-semibold text-slate-900 sm:text-base">
        {brand.name}
      </h3>
    </article>
  );
}
