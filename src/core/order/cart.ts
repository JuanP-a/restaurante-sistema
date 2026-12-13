import type { CartItem } from "@/types/domain";

export function addItemToCart(
  cart: CartItem[],
  product: { id: string; name: string; basePrice: string },
): CartItem[] {
  const idx = cart.findIndex(
    (i) =>
      i.productId === product.id && i.extras.length === 0 && i.removed.length === 0,
  );
  if (idx >= 0) {
    const copy = [...cart];
    const existing = copy[idx];
    if (existing) {
      copy[idx] = { ...existing, quantity: existing.quantity + 1 };
    }
    return copy;
  }
  return [
    ...cart,
    {
      productId: product.id,
      name: product.name,
      basePrice: product.basePrice,
      quantity: 1,
      extras: [],
      removed: [],
    },
  ];
}

export function removeItemFromCart(cart: CartItem[], index: number): CartItem[] {
  return cart.filter((_, i) => i !== index);
}

export function calculateCartSubtotal(cart: CartItem[]): number {
  return cart.reduce(
    (sum, item) =>
      sum +
      Number(item.basePrice) * item.quantity +
      item.extras.reduce((e, x) => e + Number(x.price), 0) * item.quantity,
    0,
  );
}
