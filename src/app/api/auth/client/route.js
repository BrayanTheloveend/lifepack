import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request) {
  try {
    const body = await request.json();
    const identifier = (body.identifier || "").trim();
    const password = (body.password || "").trim();

    if (!identifier) {
      return NextResponse.json(
        { success: false, message: "Veuillez renseigner votre adresse e-mail ou votre code membre." },
        { status: 400 }
      );
    }

    if (process.env.DATABASE_URL) {
      // 1. Recherche par e-mail
      let user = await prisma.user.findFirst({
        where: {
          email: { equals: identifier, mode: "insensitive" },
        },
        include: {
          referralCode: true,
          orders: {
            orderBy: { createdAt: "desc" },
            include: { items: { include: { product: true } } },
          },
        },
      });

      // 2. Recherche par code de parrainage / code membre
      if (!user) {
        const ref = await prisma.referralCode.findUnique({
          where: { code: identifier.toUpperCase() },
          include: {
            user: {
              include: {
                referralCode: true,
                orders: {
                  orderBy: { createdAt: "desc" },
                  include: { items: { include: { product: true } } },
                },
              },
            },
          },
        });
        if (ref?.user) {
          user = ref.user;
        }
      }

      // 3. Recherche par nom ou téléphone si non trouvé
      if (!user) {
        user = await prisma.user.findFirst({
          where: {
            OR: [
              { phone: { equals: identifier } },
              { name: { equals: identifier, mode: "insensitive" } },
            ],
          },
          include: {
            referralCode: true,
            orders: {
              orderBy: { createdAt: "desc" },
              include: { items: { include: { product: true } } },
            },
          },
        });
      }

      if (!user) {
        return NextResponse.json(
          {
            success: false,
            message: "Aucun membre ne correspond à cet identifiant. Vérifiez votre e-mail ou code de parrainage.",
          },
          { status: 404 }
        );
      }

      // 4. Vérification du mot de passe si le compte en possède un et qu'un mot de passe a été fourni
      if (password && user.password && user.password.toLowerCase() !== password.toLowerCase()) {
        return NextResponse.json(
          {
            success: false,
            message: "Mot de passe incorrect. Vous pouvez le retrouver dans l'e-mail de confirmation de votre commande.",
          },
          { status: 401 }
        );
      }

      const clientData = {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone || "",
        city: user.city || "",
        address: user.address || "",
        role: user.role,
        code: user.referralCode?.code || "HERBA-2026",
        joinedAt: user.joinedAt.toISOString(),
      };

      return NextResponse.json({ success: true, user: clientData });
    }

    // Fallback simulation
    return NextResponse.json({
      success: true,
      user: {
        id: "u1",
        name: "Amina Ndongo",
        email: identifier.includes("@") ? identifier : "amina.ndongo@example.com",
        phone: "+237 677 00 11 22",
        city: "Yaoundé",
        role: "CLIENT",
        code: "HERBA-2026",
        joinedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("Erreur /api/auth/client :", error);
    return NextResponse.json(
      { success: false, message: "Erreur lors de l'authentification client.", error: error.message },
      { status: 500 }
    );
  }
}
