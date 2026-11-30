export const REGULAR_SHIPPING_FEE = 25;
export const OVERNIGHT_SHIPPING_FEE = 55;
export const SHIPPING_FEE = REGULAR_SHIPPING_FEE;

export function checkPromo(promo, subtotal, now = new Date()) {
  if (!promo) return { ok: false, reason: "This promo code does not exist." };
  if (!promo.active) return { ok: false, reason: "This promotional offer is not currently active." };
  if (new Date(promo.expiresAt).getTime() < now.getTime()) {
    return { ok: false, reason: "This promo code has expired." };
  }
  if (promo.limit !== undefined && promo.uses >= promo.limit) {
    return { ok: false, reason: "This offer has reached its redemption limit." };
  }
  if (subtotal < promo.minSubtotal) {
    return { ok: false, reason: `This promo requires a minimum purchase of $${promo.minSubtotal}.` };
  }
  return { ok: true };
}

export function computeShipping(method = "regular", subtotal = 0, promo = null) {
  const isOvernight =
    method === "overnight" ||
    (typeof method === "string" && method.toLowerCase().includes("overnight"));

  if (isOvernight) {
    return OVERNIGHT_SHIPPING_FEE; // $55
  }

  if (promo?.type === "shipping") {
    return 0; // Free shipping only when explicitly granted by a valid promo code
  }

  return REGULAR_SHIPPING_FEE; // $25 (Regular delivery is always $25)
}

export function computeTotals(subtotal, promo, shippingMethod = "regular") {
  let discount = 0;
  if (promo) {
    if (promo.type === "percent") discount = Math.round((subtotal * promo.value) / 100);
    if (promo.type === "fixed") discount = Math.min(promo.value, subtotal);
  }

  const shipping = subtotal === 0 ? 0 : computeShipping(shippingMethod, subtotal, promo);
  const total = Math.max(0, subtotal - discount) + shipping;
  return { subtotal, discount, shipping, total };
}
