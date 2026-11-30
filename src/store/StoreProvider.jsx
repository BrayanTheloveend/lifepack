"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const Ctx = createContext(null);
const upsert = (list, item, same) =>
  list.some(same) ? list.map((x) => (same(x) ? item : x)) : [item, ...list];

export function StoreProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [codes, setCodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [clientUser, setClientUser] = useState(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("lifepack_client_user");
      if (stored) {
        setClientUser(JSON.parse(stored));
      }
    } catch (e) {}
  }, []);

  const loginClient = useCallback((user) => {
    setClientUser(user);
    try {
      localStorage.setItem("lifepack_client_user", JSON.stringify(user));
    } catch (e) {}
  }, []);

  const logoutClient = useCallback(() => {
    setClientUser(null);
    try {
      localStorage.removeItem("lifepack_client_user");
    } catch (e) {}
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/data");
      const json = await res.json();
      if (res.ok && json.success) {
        setProducts(json.data.products || []);
        setOrders(json.data.orders || []);
        setUsers(json.data.users || []);
        setPromotions(json.data.promotions || []);
        setCodes(json.data.codes || []);
      } else {
        setError(json.message || "Sync in progress. Your data is being safely loaded.");
      }
    } catch (err) {
      console.error("Error loading data from database:", err);
      setError("Secure connection in progress. Your data is safe.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const upsertProduct = useCallback(async (p) => {
    // Optimistic local update
    setProducts((l) => upsert(l, p, (x) => x.id === p.id || (p.slug && x.slug === p.slug)));
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(p),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setProducts((l) =>
          upsert(
            l,
            json.data,
            (x) => x.id === p.id || x.id === json.data.id || (p.slug && x.slug === json.data.slug)
          )
        );
        return { success: true, data: json.data };
      }
      return { success: false, message: json.message || "Failed to save product." };
    } catch (e) {
      console.warn("Error synchronizing product with DB:", e);
      return { success: false, message: e.message };
    }
  }, []);

  const deleteProduct = useCallback(async (idOrSlug) => {
    setProducts((l) => l.filter((p) => p.id !== idOrSlug && p.slug !== idOrSlug));
    try {
      const res = await fetch(`/api/products/${idOrSlug}`, { method: "DELETE" });
      const json = await res.json();
      return json;
    } catch (e) {
      console.warn("Error deleting product from DB:", e);
      return { success: false, message: e.message };
    }
  }, []);

  const addOrder = useCallback(async (o) => {
    setOrders((l) => [o, ...l]);
    try {
      await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(o),
      });
    } catch (e) {
      console.warn("Error saving order to DB:", e);
    }
  }, []);

  const setOrderStatus = useCallback(async (id, status) => {
    setOrders((l) => l.map((o) => (o.id === id ? { ...o, status } : o)));
    try {
      await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
    } catch (e) {
      console.warn("Error updating order status in DB:", e);
    }
  }, []);

  const updateUser = useCallback(async (u) => {
    setUsers((l) => l.map((x) => (x.id === u.id ? u : x)));
    try {
      await fetch("/api/users/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(u),
      });
    } catch (e) {
      console.warn("Error updating user in DB:", e);
    }
  }, []);

  const upsertPromotion = useCallback(async (p) => {
    setPromotions((l) => upsert(l, p, (x) => x.id === p.id));
    try {
      const res = await fetch("/api/promotions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(p),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setPromotions((l) => upsert(l, json.data, (x) => x.id === p.id || x.id === json.data.id));
      }
    } catch (e) {
      console.warn("Error syncing promotion with DB:", e);
    }
  }, []);

  const deletePromotion = useCallback(async (id) => {
    setPromotions((l) => l.filter((p) => p.id !== id));
    try {
      await fetch(`/api/promotions/${id}`, { method: "DELETE" });
    } catch (e) {
      console.warn("Error deleting promotion from DB:", e);
    }
  }, []);

  const addCode = useCallback(async (c) => {
    setCodes((l) => [c, ...l]);
  }, []);

  const setCodeStatus = useCallback((code, status) => {
    setCodes((l) => l.map((c) => (c.code === code ? { ...c, status } : c)));
  }, []);

  const checkCode = useCallback(
    (raw) => {
      const value = raw.trim().toUpperCase();
      if (!value) return { ok: false, reason: "Please enter your referral code." };
      const found = codes.find((c) => c.code === value);
      if (!found) return { ok: false, reason: "This code does not exist. Please check with your sponsor." };
      if (found.status === "Révoqué" || found.status === "Revoked") {
        return { ok: false, reason: "This code has been revoked." };
      }
      if (found.uses >= found.limit) {
        return { ok: false, reason: "This code has reached its usage limit." };
      }
      return { ok: true, code: found };
    },
    [codes]
  );

  const consumeCode = useCallback((raw) => {
    const value = raw.trim().toUpperCase();
    setCodes((l) => l.map((c) => (c.code === value ? { ...c, uses: c.uses + 1 } : c)));
  }, []);

  const usePromo = useCallback((code) => {
    setPromotions((l) => l.map((p) => (p.code === code ? { ...p, uses: p.uses + 1 } : p)));
  }, []);

  const value = useMemo(
    () => ({
      products,
      orders,
      users,
      promotions,
      codes,
      clientUser,
      loginClient,
      logoutClient,
      currentUser: clientUser || users[0] || {
        id: "admin",
        name: "Admin User",
        email: "Lifepacks44@gmail.com",
        phone: "+1 (351) 229-5271",
        city: "Los Angeles",
        joinedAt: new Date().toISOString(),
        code: "LIFE-2026",
      },
      loading,
      error,
      refetch: fetchData,
      upsertProduct,
      deleteProduct,
      addOrder,
      setOrderStatus,
      updateUser,
      upsertPromotion,
      deletePromotion,
      addCode,
      setCodeStatus,
      checkCode,
      consumeCode,
      usePromo,
    }),
    [
      products,
      orders,
      users,
      promotions,
      codes,
      clientUser,
      loginClient,
      logoutClient,
      loading,
      error,
      fetchData,
      upsertProduct,
      deleteProduct,
      addOrder,
      setOrderStatus,
      updateUser,
      upsertPromotion,
      deletePromotion,
      addCode,
      setCodeStatus,
      checkCode,
      consumeCode,
      usePromo,
    ]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be used within <StoreProvider>");
  return v;
}
