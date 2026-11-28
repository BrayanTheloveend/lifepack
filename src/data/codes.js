import { users } from "./users.js";

// Un code unique par utilisateur (contrainte @unique sur userId)
const personal = users.map((u, i) => ({
  code: u.code,
  ownerId: u.id,
  uses: users.filter((x) => x.sponsorId === u.id).length,
  limit: 10,
  createdAt: u.joinedAt,
  status: "Actif",
}));

// Codes généraux / publics (ownerId = null pour ne pas enfreindre l'unicité de userId)
export const codes = [
  { code: "LIFEPACK-2026", ownerId: null, uses: 4, limit: 100, createdAt: "2026-01-01", status: "Actif" },
  { code: "HERBA-2026", ownerId: null, uses: 6, limit: 100, createdAt: "2026-01-01", status: "Actif" },
  { code: "VIP-420", ownerId: null, uses: 2, limit: 50, createdAt: "2026-01-01", status: "Actif" },
  ...personal,
];
