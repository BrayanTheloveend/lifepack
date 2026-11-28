// Cookie d'accès à la boutique.
// Émis côté serveur par /api/referral/validate (httpOnly, sameSite: lax).
// Conservé également côté client pour compatibilité middleware et lecture synchrone.
export const ACCESS_COOKIE = "herbaria_access";
export function grantAccess(days = 30) {
    const maxAge = days * 24 * 60 * 60;
    document.cookie = `${ACCESS_COOKIE}=1; path=/; max-age=${maxAge}; samesite=lax`;
}
export function revokeAccess() {
    document.cookie = `${ACCESS_COOKIE}=; path=/; max-age=0; samesite=lax`;
}
