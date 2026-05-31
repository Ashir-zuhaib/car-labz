import type { CartItem, Product } from '../types/product';
import { normalizeProductImage } from './api';
import { getProductPrice, getProductTitle } from './product-utils';

const CART_STORAGE_KEY = 'acl-demo-cart';

export function loadCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
}

export function productToCartItem(product: Product, quantity = 1): CartItem {
  return {
    id: product.id,
    title: getProductTitle(product),
    price: getProductPrice(product),
    image: normalizeProductImage(product),
    quantity,
    slug: product.slug,
    brand: product.brand || product.brand_name,
  };
}

export function addToCart(product: Product, quantity = 1): CartItem[] {
  return addToCartFromItem(productToCartItem(product, quantity));
}

export function addToCartFromItem(item: CartItem): CartItem[] {
  const items = loadCart();
  const existing = items.find(
    (cartItem) => String(cartItem.id) === String(item.id),
  );

  if (existing) {
    existing.quantity += item.quantity;
  } else {
    items.push(item);
  }

  saveCart(items);
  window.dispatchEvent(new CustomEvent('cart-updated'));
  return items;
}

export function removeFromCart(id: string | number): CartItem[] {
  const items = loadCart().filter((item) => String(item.id) !== String(id));
  saveCart(items);
  window.dispatchEvent(new CustomEvent('cart-updated'));
  return items;
}

export function updateCartQuantity(
  id: string | number,
  quantity: number,
): CartItem[] {
  const items = loadCart().map((item) =>
    String(item.id) === String(id)
      ? { ...item, quantity: Math.max(1, quantity) }
      : item,
  );
  saveCart(items);
  window.dispatchEvent(new CustomEvent('cart-updated'));
  return items;
}

export function getCartCount(): number {
  return loadCart().reduce((sum, item) => sum + item.quantity, 0);
}

export function getCartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => {
    if (item.price == null) return sum;
    return sum + item.price * item.quantity;
  }, 0);
}
