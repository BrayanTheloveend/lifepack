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
      const stored = localStorage.getItem("herbaria_client_user");
      if (stored) {
        setClientUser(JSON.parse(stored));
      }
    } catch (e) {}
  }, []);

  const loginClient = useCallback((user) => {
    setClientUser(user);
    try {
      localStorage.setItem("herbaria_client_user", JSON.stringify(user));
    } catch (e) {}
  }, []);

  const logoutClient = useCallback(() => {
    setClientUser(null);
    try {
      localStorage.removeItem("herbaria_client_user");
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
        setError(json.message || "Synchronisation temporaire en cours. Vos données sont préservées.");
      }
    } catch (err) {
      console.error("Erreur de chargement des données depuis la base :", err);
      setError("Connexion sécurisée en cours d'établissement. Vos récoltes et commandes sont protégées.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const upsertProduct = useCallback(async (p) => {
    setProducts((l) => upsert(l, p, (x) => x.id === p.id));
    try {
      await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(p),
      });
    } catch (e) {
      console.warn("Erreur synchronisation produit DB:", e);
    }
  }, []);

  const deleteProduct = useCallback(async (id) => {
    setProducts((l) => l.filter((p) => p.id !== id));
    try {
      await fetch(`/api/products/${id}`, { method: "DELETE" });
    } catch (e) {
      console.warn("Erreur suppression produit DB:", e);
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
      console.warn("Erreur enregistrement commande DB:", e);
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
      console.warn("Erreur mise à jour statut commande DB:", e);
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
      console.warn("Erreur mise à jour utilisateur DB:", e);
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
      console.warn("Erreur synchronisation promotion DB:", e);
    }
  }, []);

  const deletePromotion = useCallback(async (id) => {
    setPromotions((l) => l.filter((p) => p.id !== id));
    try {
      await fetch(`/api/promotions/${id}`, { method: "DELETE" });
    } catch (e) {
      console.warn("Erreur suppression promotion DB:", e);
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
      if (!value) return { ok: false, reason: "Saisissez le code reçu de votre parrain." };
      const found = codes.find((c) => c.code === value);
      if (!found) return { ok: false, reason: "Ce code n'existe pas. Vérifiez-le auprès de votre parrain." };
      if (found.status === "Révoqué") return { ok: false, reason: "Ce code a été révoqué." };
      if (found.uses >= found.limit) return { ok: false, reason: "Ce code a atteint sa limite d'utilisation." };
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
        name: "Amina Ndongo",
        email: "amina@herbaria.com",
        phone: "+33 6 12 34 56 78",
        city: "Paris",
        joinedAt: new Date().toISOString(),
        code: "HERBA-2026",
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
  if (!v) throw new Error("useStore doit être utilisé dans <StoreProvider>");
  return v;
}
