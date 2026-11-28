// Cookie d'accès à la boutique après confirmation d'âge (21+ ans).
export const ACCESS_COOKIE = "herbaria_access";
export const AGE_COOKIE = "herbaria_age_verified";

export function grantAccess(days = 30) {
    const maxAge = days * 24 * 60 * 60;
    document.cookie = `${ACCESS_COOKIE}=1; path=/; max-age=${maxAge}; samesite=lax`;
    document.cookie = `${AGE_COOKIE}=1; path=/; max-age=${maxAge}; samesite=lax`;
}

export function revokeAccess() {
    document.cookie = `${ACCESS_COOKIE}=; path=/; max-age=0; samesite=lax`;
    document.cookie = `${AGE_COOKIE}=; path=/; max-age=0; samesite=lax`;
}
