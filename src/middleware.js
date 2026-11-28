import { NextResponse } from "next/server";
import { ACCESS_COOKIE, AGE_COOKIE } from "@/lib/access";

// Verrouille la boutique : sans confirmation d'âge légal (21+), redirection vers "/"
export function middleware(req) {
    const hasAccess =
      req.cookies.get(ACCESS_COOKIE)?.value === "1" ||
      req.cookies.get(AGE_COOKIE)?.value === "1";

    if (hasAccess) {
        return NextResponse.next();
    }

    const url = req.nextUrl.clone();
    url.pathname = "/";
    url.search = "";
    return NextResponse.redirect(url);
}

export const config = {
    matcher: ["/boutique/:path*", "/commande/:path*", "/compte/:path*"],
};
