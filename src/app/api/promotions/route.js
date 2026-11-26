import { NextResponse } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { promotions as fallbackPromos } from "@/data/promotions";
import { checkPromo } from "@/lib/pricing";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code");
    const subtotal = Number(searchParams.get("subtotal") || 0);

    if (code) {
      const upper = code.trim().toUpperCase();
      let promo = null;

      if (process.env.DATABASE_URL) {
        promo = await prisma.promotion.findUnique({
          where: { code: upper },
        });
      } else {
        promo = fallbackPromos.find((p) => p.code === upper);
      }

      const check = checkPromo(promo, subtotal);
      if (!check.ok) {
        return NextResponse.json({ ok: false, reason: check.reason }, { status: 400 });
      }

      return NextResponse.json({ ok: true, promo });
    }

    // Liste des promotions actives
    if (process.env.DATABASE_URL) {
      const list = await prisma.promotion.findMany({
        where: { active: true },
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json({ success: true, data: list });
    }

    return NextResponse.json({ success: true, data: fallbackPromos.filter((p) => p.active) });
  } catch (error) {
    console.error("Erreur GET /api/promotions :", error);
    return NextResponse.json(
      { success: false, message: "Erreur serveur", error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { code, label, type, value, minSubtotal, limit, expiresAt, active } = body;

    if (!code || !label || !type || value === undefined) {
      return NextResponse.json(
        { success: false, message: "Code, libellé, type et valeur sont obligatoires." },
        { status: 400 }
      );
    }

    const created = await prisma.promotion.create({
      data: {
        code: code.trim().toUpperCase(),
        label,
        type,
        value: Number(value),
        minSubtotal: minSubtotal ? Number(minSubtotal) : 0,
        limit: limit ? Number(limit) : null,
        expiresAt: new Date(expiresAt),
        active: active !== undefined ? Boolean(active) : true,
      },
    });

    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (error) {
    console.error("Erreur POST /api/promotions :", error);
    return NextResponse.json(
      { success: false, message: "Impossible de créer la promotion", error: error.message },
      { status: 500 }
    );
  }
}
