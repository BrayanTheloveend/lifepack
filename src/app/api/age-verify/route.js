import { NextResponse } from "next/server";
import { ACCESS_COOKIE, AGE_COOKIE } from "@/lib/access";

export async function POST() {
  const response = NextResponse.json({
    ok: true,
    message: "Âge confirmé (21+ ans). Accès à la boutique autorisé.",
  });

  const cookieOptions = {
    value: "1",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 30 * 24 * 60 * 60, // 30 jours
    path: "/",
  };

  response.cookies.set({ name: ACCESS_COOKIE, ...cookieOptions });
  response.cookies.set({ name: AGE_COOKIE, ...cookieOptions });

  return response;
}
