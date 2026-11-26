import { NextResponse } from "next/server";
import { ACCESS_COOKIE } from "@/lib/access";
// Verrouille la boutique : sans cookie d'accès, retour à la page du code.
export function middleware(req) {
    if (req.cookies.get(ACCESS_COOKIE)?.value === "1")
        return NextResponse.next();
    const url = req.nextUrl.clone();
    url.pathname = "/";
    url.search = "";
    return NextResponse.redirect(url);
}
export const config = {
    matcher: ["/boutique/:path*", "/commande/:path*", "/compte/:path*"],
};
