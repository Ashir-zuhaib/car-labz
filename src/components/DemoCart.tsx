import { useEffect, useState } from 'react';
import type { CartItem } from '../types/product';
import {
  getCartSubtotal,
  loadCart,
  removeFromCart,
  updateCartQuantity,
} from '../lib/cart';
import { formatPrice } from '../lib/product-utils';
import { PLACEHOLDER_IMAGE } from '../lib/api';

export default function DemoCart() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [mounted, setMounted] = useState(false);

  const refreshCart = () => setItems(loadCart());

  useEffect(() => {
    setMounted(true);
    refreshCart();

    const handleUpdate = () => refreshCart();
    window.addEventListener('cart-updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);

    return () => {
      window.removeEventListener('cart-updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  const subtotal = getCartSubtotal(items);

  const handleRemove = (id: string | number) => {
    setItems(removeFromCart(id));
  };

  const handleQuantityChange = (id: string | number, quantity: number) => {
    setItems(updateCartQuantity(id, quantity));
  };

  if (!mounted) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-24 rounded-xl bg-slate-200" />
        <div className="h-24 rounded-xl bg-slate-200" />
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center sm:p-12">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
          <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
            />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-slate-900">Your cart is empty</h2>
        <p className="mt-2 text-slate-600">
          Add products from Featured Products or a Category page to get started.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <a href="/featured-products" className="btn-primary">
            Browse Featured Products
          </a>
          <a href="/category/amplifiers" className="btn-secondary">
            Browse Amplifiers
          </a>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {items.map((item) => (
          <CartLineItem
            key={String(item.id)}
            item={item}
            onRemove={handleRemove}
            onQuantityChange={handleQuantityChange}
          />
        ))}

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <span className="text-slate-600">Subtotal</span>
            <span className="text-xl font-bold text-slate-900">
              {formatPrice(subtotal)}
            </span>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Prices are for display purposes. No real payment is processed.
          </p>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="btn-primary mt-4 w-full"
          >
            Checkout
          </button>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setShowModal(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="checkout-modal-title"
            className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-600">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h2 id="checkout-modal-title" className="text-xl font-bold text-slate-900">
              Checkout Unavailable
            </h2>
            <p className="mt-3 text-slate-600">
              Checkout API is available, but disabled for safety.
            </p>
            <p className="mt-2 text-sm text-slate-500">
              The live API supports <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">POST /api/checkout</code> and{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">POST /api/checkout/verify</code> when configured with Stripe credentials.
            </p>
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="btn-primary mt-6 w-full"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}

interface CartLineItemProps {
  item: CartItem;
  onRemove: (id: string | number) => void;
  onQuantityChange: (id: string | number, quantity: number) => void;
}

function CartLineItem({ item, onRemove, onQuantityChange }: CartLineItemProps) {
  const [imageSrc, setImageSrc] = useState(item.image || PLACEHOLDER_IMAGE);

  return (
    <div className="flex gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-slate-100 sm:h-24 sm:w-24">
        <img
          src={imageSrc}
          alt={item.title}
          className="h-full w-full object-contain p-2"
          onError={() => setImageSrc(PLACEHOLDER_IMAGE)}
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        {item.brand && (
          <p className="text-xs font-semibold uppercase tracking-wide text-red-600">
            {item.brand}
          </p>
        )}
        <h3 className="line-clamp-2 text-sm font-semibold text-slate-900 sm:text-base">
          {item.title}
        </h3>
        <p className="mt-1 font-bold text-slate-900">{formatPrice(item.price)}</p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <div className="flex items-center rounded-lg border border-slate-200">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => onQuantityChange(item.id, item.quantity - 1)}
              className="px-3 py-1.5 text-slate-600 hover:bg-slate-50"
            >
              −
            </button>
            <span className="min-w-[2rem] px-2 text-center text-sm font-medium">
              {item.quantity}
            </span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => onQuantityChange(item.id, item.quantity + 1)}
              className="px-3 py-1.5 text-slate-600 hover:bg-slate-50"
            >
              +
            </button>
          </div>

          <button
            type="button"
            onClick={() => onRemove(item.id)}
            className="text-sm font-medium text-red-600 hover:text-red-700"
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  );
}
