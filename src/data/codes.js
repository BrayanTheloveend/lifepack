import { users } from "./users.js";
// Codes personnels des membres + quelques codes émis par l'administration.
const personal = users.map((u, i) => ({
    code: u.code,
    ownerId: u.id,
    uses: users.filter((x) => x.sponsorId === u.id).length,
    limit: 5,
    createdAt: u.joinedAt,
    status: i === 7 ? "Révoqué" : "Actif",
}));
export const codes = [
    { code: "HERBA-2026", ownerId: null, uses: 3, limit: 50, createdAt: "2026-08-01", status: "Actif" },
    { code: "FONDATEURS", ownerId: null, uses: 1, limit: 10, createdAt: "2026-08-01", status: "Actif" },
    ...personal,
];
