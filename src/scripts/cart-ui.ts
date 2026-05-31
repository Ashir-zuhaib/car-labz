import type { CartItem } from '../types/product';
import { addToCartFromItem, getCartCount } from '../lib/cart';

function updateCartBadge() {
  const badge = document.getElementById('cart-count');
  if (!badge) return;

  const count = getCartCount();
  badge.textContent = count > 99 ? '99+' : String(count);
  badge.classList.toggle('hidden', count === 0);
}

function bindAddToCartButtons() {
  document.querySelectorAll<HTMLButtonElement>('[data-add-to-cart]').forEach((button) => {
    if (button.dataset.bound === 'true') return;
    button.dataset.bound = 'true';

    button.addEventListener('click', () => {
      try {
        const item = JSON.parse(button.dataset.addToCart || '{}') as CartItem;
        addToCartFromItem(item);
        button.textContent = 'Added!';
        button.classList.remove('bg-slate-900', 'hover:bg-slate-800');
        button.classList.add('bg-emerald-600');
        window.setTimeout(() => {
          button.textContent = 'Add to Cart';
          button.classList.add('bg-slate-900', 'hover:bg-slate-800');
          button.classList.remove('bg-emerald-600');
        }, 2000);
      } catch (error) {
        console.error('[Cart]', error);
      }
    });
  });
}

export function initCartUi() {
  bindAddToCartButtons();
  updateCartBadge();
}

if (typeof document !== 'undefined') {
  initCartUi();
  document.addEventListener('astro:page-load', initCartUi);
  window.addEventListener('cart-updated', updateCartBadge);
  window.addEventListener('storage', updateCartBadge);
}
