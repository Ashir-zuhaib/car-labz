# American Car Labz Product Showcase

A polished client-facing demo built with **Astro**, **React**, and **Tailwind CSS**. It consumes the American Car Labz public API to display product images, brand listings, category pages, and a frontend-only demo cart.

## Quick Start

```bash
# Install dependencies
npm install

# Copy environment variables (optional — defaults to production API)
cp .env.example .env

# Start development server
npm run dev
```

Open [http://localhost:4321](http://localhost:4321) in your browser.

## Build & Preview

```bash
npm run build
npm run preview
```

## Pages

| Route | Description |
|-------|-------------|
| `/` | Landing page with hero, featured products, and brands strip |
| `/brands` | Full brand grid from the API |
| `/featured-products` | Featured products with add-to-cart |
| `/category/[category]` | Dynamic category product listings with pagination |
| `/cart` | Demo cart (localStorage) with mock checkout |

Pre-built category routes: `amplifiers`, `subwoofers`, `speakers`, `demo`.

## API Routes Used

All API access goes through `src/lib/api.ts`.

| Method | Endpoint | Used By |
|--------|----------|---------|
| GET | `/api/brands` | Home, Brands page |
| GET | `/api/featured-products` | Home, Featured Products page |
| GET | `/api/category/[category]?page=0` | Category pages (primary) |
| GET | `/api/products/[category]?page=0` | Category pages (fallback) |
| POST | `/api/checkout` | Not called (demo safety) |
| POST | `/api/checkout/verify` | Not called (demo safety) |

**Base URL:** `https://americancarlabz.vercel.app/api`

## Changing the API Base URL

Set the environment variable in `.env`:

```env
PUBLIC_API_BASE_URL=https://americancarlabz.vercel.app/api
```

The app reads this via `import.meta.env.PUBLIC_API_BASE_URL` in `src/lib/api.ts`. If unset, it falls back to the production URL above.

## Image Display Logic

Product and brand images use a defensive fallback chain in `src/lib/api.ts`:

1. `product.thumbnail`
2. `product.image`
3. `product.images[0]`
4. `/placeholder-product.svg` (local placeholder)

Components also handle `onError` on `<img>` tags to swap to the placeholder if a remote URL fails to load.

## Project Structure

```
src/
├── components/       # React components (ProductCard, ProductGrid, DemoCart, etc.)
├── layouts/          # BaseLayout.astro
├── lib/
│   ├── api.ts        # Centralized API functions
│   ├── cart.ts       # localStorage cart helpers
│   └── product-utils.ts
├── pages/            # Astro pages
├── styles/           # Tailwind global CSS
└── types/            # Shared TypeScript types
```

## Demo Limitations

- **No real checkout** — The Demo Checkout button shows a modal explaining that Stripe checkout is disabled for demo safety.
- **Frontend-only cart** — Cart data is stored in `localStorage` and is not synced to any backend.
- **Static category paths** — Category pages are pre-generated for common categories at build time. Add more in `src/pages/category/[category].astro` → `getStaticPaths()`.
- **API availability** — The demo depends on the live public API. If the API is down, friendly error states are shown with retry suggestions.
- **External product links** — "View Details" links point to SoundLabz product URLs when a slug is available.

## Tech Stack

- [Astro 5](https://astro.build/)
- [React 19](https://react.dev/)
- [Tailwind CSS 3](https://tailwindcss.com/)
- TypeScript

## License

Demo project for client presentation purposes.
