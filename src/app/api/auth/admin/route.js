import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export const ADMIN_COOKIE = "herbaria_admin_session";

export async function GET() {
  const cookieStore = await cookies();
  const session = cookieStore.get(ADMIN_COOKIE)?.value;
  return NextResponse.json({ authenticated: session === "1" });
}

export async function POST(request) {
  try {
    const { email, password } = await request.json();
    const cleanEmail = (email || "").trim().toLowerCase();
    const cleanPass = (password || "").trim();

    const expectedPass = process.env.ADMIN_PASSWORD || "admin2026";
    const defaultAdminEmail = (process.env.ADMIN_EMAIL || "admin@herbaria.com").toLowerCase();

    let isValid = false;

    // 1. Vérification contre identifiants par défaut ou variables d'environnement
    if ((cleanEmail === defaultAdminEmail || cleanEmail === "admin") && cleanPass === expectedPass) {
      isValid = true;
    }

    // 2. Vérification contre la base de données Supabase (utilisateurs avec rôle ADMIN)
    if (!isValid && process.env.DATABASE_URL) {
      const dbAdmin = await prisma.user.findFirst({
        where: {
          email: { equals: cleanEmail, mode: "insensitive" },
          role: "ADMIN",
        },
      });

      if (dbAdmin && cleanPass === expectedPass) {
        isValid = true;
      }
    }

    if (!isValid) {
      return NextResponse.json(
        {
          success: false,
          message: "Identifiants administrateur incorrects. Seul l'administrateur a accès au dashboard.",
        },
        { status: 401 }
      );
    }

    // Poser le cookie de session Admin sécurisé
    const cookieStore = await cookies();
    cookieStore.set(ADMIN_COOKIE, "1", {
      path: "/",
      maxAge: 7 * 24 * 60 * 60, // 7 jours
      sameSite: "lax",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    });

    return NextResponse.json({
      success: true,
      message: "Session administrateur établie.",
    });
  } catch (error) {
    console.error("Erreur login admin:", error);
    return NextResponse.json(
      { success: false, message: "Erreur serveur lors de la connexion administrateur." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE, "", {
    path: "/",
    maxAge: 0,
    sameSite: "lax",
    httpOnly: true,
  });
  return NextResponse.json({ success: true, message: "Session administrateur révoquée." });
}
