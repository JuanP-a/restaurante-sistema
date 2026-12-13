import { describe, it, expect } from "vitest";
import { addItemToCart, removeItemFromCart, calculateCartSubtotal } from "./cart";
import type { CartItem } from "@/types/domain";

const product = { id: "p1", name: "Taco", basePrice: "20" };

describe("addItemToCart", () => {
  it("agrega un producto nuevo al carrito vacío", () => {
    const cart = addItemToCart([], product);
    expect(cart).toEqual([
      { productId: "p1", name: "Taco", basePrice: "20", quantity: 1, extras: [], removed: [] },
    ]);
  });

  it("incrementa la cantidad si el mismo producto ya está sin extras ni removidos", () => {
    const cart = addItemToCart(
      [{ productId: "p1", name: "Taco", basePrice: "20", quantity: 1, extras: [], removed: [] }],
      product,
    );
    expect(cart).toHaveLength(1);
    expect(cart[0]?.quantity).toBe(2);
  });

  it("agrega una línea separada si el producto existente tiene extras o removidos", () => {
    const existing: CartItem = {
      productId: "p1",
      name: "Taco",
      basePrice: "20",
      quantity: 1,
      extras: [{ name: "queso", price: "5" }],
      removed: [],
    };
    const cart = addItemToCart([existing], product);
    expect(cart).toHaveLength(2);
    expect(cart[1]?.quantity).toBe(1);
  });
});

describe("removeItemFromCart", () => {
  it("quita el ítem en el índice dado", () => {
    const cart: CartItem[] = [
      { productId: "p1", name: "Taco", basePrice: "20", quantity: 1, extras: [], removed: [] },
      { productId: "p2", name: "Torta", basePrice: "40", quantity: 1, extras: [], removed: [] },
    ];
    expect(removeItemFromCart(cart, 0)).toEqual([cart[1]]);
  });
});

describe("calculateCartSubtotal", () => {
  it("suma precio base x cantidad más extras x cantidad", () => {
    const cart: CartItem[] = [
      {
        productId: "p1",
        name: "Taco",
        basePrice: "20",
        quantity: 2,
        extras: [{ name: "queso", price: "5" }],
        removed: [],
      },
    ];
    // (20 + 5) * 2 = 50
    expect(calculateCartSubtotal(cart)).toBe(50);
  });

  it("carrito vacío da subtotal 0", () => {
    expect(calculateCartSubtotal([])).toBe(0);
  });
});
