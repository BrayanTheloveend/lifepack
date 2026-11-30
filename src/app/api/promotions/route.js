import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { promotions as fallbackPromos } from "@/data/promotions";
import { checkPromo } from "@/lib/pricing";
import { verifyAdminSession } from "@/lib/auth-admin";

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

    if (process.env.DATABASE_URL) {
      const list = await prisma.promotion.findMany({
        where: { active: true },
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json({ success: true, data: list });
    }

    return NextResponse.json({ success: true, data: fallbackPromos.filter((p) => p.active) });
  } catch (error) {
    console.error("GET /api/promotions error:", error);
    return NextResponse.json(
      { success: false, message: "Server error", error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const isAuthed = await verifyAdminSession();
    if (!isAuthed) {
      return NextResponse.json(
        { success: false, message: "Unauthorized: Administrator privileges required to create promotions." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { id, code, label, type, value, minSubtotal, limit, expiresAt, active } = body;

    if (!code || !label || !type || value === undefined) {
      return NextResponse.json(
        { success: false, message: "Code, description, type, and value are required." },
        { status: 400 }
      );
    }

    const upperCode = code.trim().toUpperCase();
    const promoData = {
      label,
      type,
      value: Number(value),
      minSubtotal: minSubtotal ? Number(minSubtotal) : 0,
      limit: limit ? Number(limit) : null,
      expiresAt: expiresAt ? new Date(expiresAt) : new Date("2027-12-31"),
      active: active !== undefined ? Boolean(active) : false,
    };

    if (process.env.DATABASE_URL) {
      let existing = null;
      if (id && !id.startsWith("pr")) {
        existing = await prisma.promotion.findUnique({ where: { id } });
      }
      if (!existing && upperCode) {
        existing = await prisma.promotion.findUnique({ where: { code: upperCode } });
      }

      let promo;
      if (existing) {
        promo = await prisma.promotion.update({
          where: { id: existing.id },
          data: {
            code: upperCode,
            ...promoData,
          },
        });
      } else {
        promo = await prisma.promotion.create({
          data: {
            code: upperCode,
            ...promoData,
          },
        });
      }

      return NextResponse.json({ success: true, data: promo }, { status: 200 });
    }

    // Fallback simulation
    const simulated = { id: id || `pr${Date.now()}`, code: upperCode, ...promoData };
    return NextResponse.json({ success: true, data: simulated, source: "mock" }, { status: 200 });
  } catch (error) {
    console.error("POST /api/promotions error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to save promotion", error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Missing promo ID." },
        { status: 400 }
      );
    }

    if (process.env.DATABASE_URL) {
      await prisma.promotion.delete({
        where: { id },
      });
    }

    return NextResponse.json({ success: true, message: "Promotion deleted." });
  } catch (error) {
    console.error("DELETE /api/promotions error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to delete promotion", error: error.message },
      { status: 500 }
    );
  }
}
