export const FREE_SHIPPING_FROM = 49;
export const SHIPPING_FEE = 5;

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

export function computeTotals(subtotal, promo) {
  let discount = 0;
  let freeShipping = subtotal >= FREE_SHIPPING_FROM;
  if (promo) {
    if (promo.type === "percent") discount = Math.round((subtotal * promo.value) / 100);
    if (promo.type === "fixed") discount = Math.min(promo.value, subtotal);
    if (promo.type === "shipping") freeShipping = true;
  }
  const shipping = subtotal === 0 || freeShipping ? 0 : SHIPPING_FEE;
  const total = Math.max(0, subtotal - discount) + shipping;
  return { subtotal, discount, shipping, total };
}
