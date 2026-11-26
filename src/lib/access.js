// Cookie d'accès à la boutique (posé après saisie d'un code valide).
// FRONTEND SEULEMENT : quand le backend existera, ce cookie devra être émis
// par le serveur (httpOnly, signé) après vérification du code.
export const ACCESS_COOKIE = "herbaria_access";
export function grantAccess(days = 30) {
    const maxAge = days * 24 * 60 * 60;
    document.cookie = `${ACCESS_COOKIE}=1; path=/; max-age=${maxAge}; samesite=lax`;
}
export function revokeAccess() {
    document.cookie = `${ACCESS_COOKIE}=; path=/; max-age=0; samesite=lax`;
}
