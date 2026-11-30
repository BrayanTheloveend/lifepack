"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { checkPromo, computeTotals } from "@/lib/pricing";
import { useStore } from "./StoreProvider";

const Ctx = createContext(null);
const KEY = "lifepack_cart_v1";
const LEGACY_KEY = "herbaria_cart_v1";

export function CartProvider({ children }) {
  const { products, promotions } = useStore();
  const [items, setItems] = useState({});
  const [promoCode, setPromoCode] = useState(null);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      let raw = localStorage.getItem(KEY);
      if (!raw) {
        raw = localStorage.getItem(LEGACY_KEY);
      }
      if (raw) {
        const saved = JSON.parse(raw);
        setItems(saved.items ?? {});
        setPromoCode(saved.promo ?? null);
      }
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify({ items, promo: promoCode }));
    } catch {}
  }, [items, promoCode, ready]);

  const lines = useMemo(
    () =>
      Object.entries(items)
        .map(([id, qty]) => ({
          product: products.find((p) => p.id === id || p.slug === id),
          qty,
        }))
        .filter((l) => !!l.product && l.qty > 0),
    [items, products]
  );

  const subtotal = lines.reduce((s, l) => s + l.product.price * l.qty, 0);
  const promoRaw = promotions.find((p) => p.code === promoCode);
  const promo = promoRaw && checkPromo(promoRaw, subtotal).ok ? promoRaw : null;
  const totals = useMemo(() => computeTotals(subtotal, promo), [subtotal, promo]);
  const count = lines.reduce((s, l) => s + l.qty, 0);

  const add = useCallback(
    (id, qty = 1) => {
      setItems((m) => {
        const product = products.find((p) => p.id === id || p.slug === id);
        const max = product?.stock ?? 99;
        return { ...m, [id]: Math.min(max, (m[id] ?? 0) + qty) };
      });
      setOpen(true);
    },
    [products]
  );

  const setQty = useCallback(
    (id, qty) => {
      setItems((m) => {
        const next = { ...m };
        const max = products.find((p) => p.id === id || p.slug === id)?.stock ?? 99;
        if (qty <= 0) delete next[id];
        else next[id] = Math.min(max, qty);
        return next;
      });
    },
    [products]
  );

  const remove = useCallback(
    (id) =>
      setItems((m) => {
        const next = { ...m };
        delete next[id];
        return next;
      }),
    []
  );

  const clear = useCallback(() => {
    setItems({});
    setPromoCode(null);
  }, []);

  const applyPromo = useCallback(
    (raw) => {
      const code = raw.trim().toUpperCase();
      if (!code) return { ok: false, message: "Please enter a promotional code." };
      const found = promotions.find((p) => p.code === code);
      const check = checkPromo(found, subtotal);
      if (!check.ok) return { ok: false, message: check.reason };
      setPromoCode(code);
      return { ok: true, message: `Promo code ${code} applied successfully.` };
    },
    [promotions, subtotal]
  );

  const clearPromo = useCallback(() => setPromoCode(null), []);

  const value = useMemo(
    () => ({
      lines,
      count,
      promo,
      totals,
      open,
      setOpen,
      add,
      setQty,
      remove,
      clear,
      applyPromo,
      clearPromo,
    }),
    [lines, count, promo, totals, open, add, setQty, remove, clear, applyPromo, clearPromo]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useCart must be used within <CartProvider>");
  return v;
}
