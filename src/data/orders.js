import { products } from "./products.js";
import { users } from "./users.js";
import { computeTotals } from "../lib/pricing.js";
// Générateur déterministe (pas de Math.random : évite les écarts serveur/client).
function lcg(seed) {
    let s = seed;
    return () => {
        s = (s * 1664525 + 1013904223) % 4294967296;
        return s / 4294967296;
    };
}
const BASE = Date.UTC(2026, 10, 24); // 24 novembre 2026
const DAY = 86_400_000;
const payments = ["Mobile Money", "Paiement à la livraison"];
function build() {
    const rnd = lcg(42);
    const out = [];
    const sellable = products.filter((p) => p.status === "Actif");
    for (let i = 0; i < 46; i++) {
        const daysAgo = Math.floor((i / 46) * 30) + (i % 3 === 0 ? 0 : 0);
        const date = new Date(BASE - daysAgo * DAY - Math.floor(rnd() * 12) * 3_600_000).toISOString();
        const user = users[Math.floor(rnd() * users.length)];
        const nLines = 1 + Math.floor(rnd() * 3);
        const picked = new Set();
        while (picked.size < nLines)
            picked.add(Math.floor(rnd() * sellable.length));
        const lines = [...picked].map((idx) => ({
            productId: sellable[idx].id,
            qty: 1 + Math.floor(rnd() * 3),
            price: sellable[idx].price,
        }));
        const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
        const t = computeTotals(subtotal);
        let status;
        if (daysAgo > 6)
            status = rnd() < 0.08 ? "Annulée" : "Livrée";
        else if (daysAgo > 2)
            status = rnd() < 0.7 ? "Expédiée" : "Livrée";
        else
            status = "À préparer";
        const payment = payments[rnd() < 0.62 ? 0 : 1];
        out.push({
            id: `HB-${1100 - i}`,
            date,
            userId: user.id,
            lines,
            ...t,
            status,
            payment,
            paid: status === "Annulée" ? false : payment === "Mobile Money" || status === "Livrée",
            city: user.city,
            address: "Quartier à préciser",
        });
    }
    return out;
}
export const orders = build();
