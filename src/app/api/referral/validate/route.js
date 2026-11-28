import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { codes as fallbackCodes } from "@/data/codes";
import { ACCESS_COOKIE } from "@/lib/access";

function createSuccessResponse(payload) {
  const response = NextResponse.json(payload);
  response.cookies.set({
    name: ACCESS_COOKIE,
    value: "1",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 30 * 24 * 60 * 60, // 30 jours
    path: "/",
  });
  return response;
}

export async function POST(request) {
  try {
    const body = await request.json();
    const raw = (body.code || "").trim().toUpperCase();

    if (!raw) {
      return NextResponse.json(
        { ok: false, reason: "Saisissez votre code confidentiel de parrainage." },
        { status: 400 }
      );
    }

    if (process.env.DATABASE_URL) {
      const found = await prisma.referralCode.findUnique({
        where: { code: raw },
        include: {
          user: { select: { id: true, name: true } },
        },
      });

      if (!found) {
        return NextResponse.json(
          { ok: false, reason: "Ce code n'existe pas. Vérifiez auprès de votre parrain." },
          { status: 404 }
        );
      }

      if (found.status === "Révoqué") {
        return NextResponse.json(
          { ok: false, reason: "Ce code d'accès a été révoqué." },
          { status: 403 }
        );
      }

      if (found.uses >= found.limit) {
        return NextResponse.json(
          { ok: false, reason: "Ce code d'invitation a atteint son quota d'accès." },
          { status: 403 }
        );
      }

      // Consommer une utilisation
      const updated = await prisma.referralCode.update({
        where: { id: found.id },
        data: { uses: { increment: 1 } },
      });

      return createSuccessResponse({
        ok: true,
        message: "Accès privilégié déverrouillé !",
        code: updated.code,
        sponsor: found.user?.name,
      });
    }

    // Mode secours
    const found = fallbackCodes.find((c) => c.code === raw);
    if (!found) {
      return NextResponse.json(
        { ok: false, reason: "Ce code n'existe pas. Vérifiez auprès de votre parrain." },
        { status: 404 }
      );
    }
    if (found.status === "Révoqué") {
      return NextResponse.json(
        { ok: false, reason: "Ce code d'accès a été révoqué." },
        { status: 403 }
      );
    }
    if (found.uses >= found.limit) {
      return NextResponse.json(
        { ok: false, reason: "Ce code d'invitation a atteint son quota d'accès." },
        { status: 403 }
      );
    }

    return createSuccessResponse({
      ok: true,
      message: "Accès privilégié déverrouillé !",
      code: found.code,
      source: "mock",
    });
  } catch (error) {
    console.error("Erreur POST /api/referral/validate :", error);
    return NextResponse.json(
      { ok: false, reason: "Erreur serveur lors de la validation du code.", error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true, message: "Accès révoqué." });
  response.cookies.set({
    name: ACCESS_COOKIE,
    value: "",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });
  return response;
}
