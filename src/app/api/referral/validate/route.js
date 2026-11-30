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
    maxAge: 30 * 24 * 60 * 60, // 30 days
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
        { ok: false, reason: "Please enter your referral invite code." },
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
          { ok: false, reason: "This code does not exist. Please check with your sponsor." },
          { status: 404 }
        );
      }

      if (found.status === "Révoqué" || found.status === "Revoked") {
        return NextResponse.json(
          { ok: false, reason: "This access code has been revoked." },
          { status: 403 }
        );
      }

      if (found.uses >= found.limit) {
        return NextResponse.json(
          { ok: false, reason: "This invite code has reached its usage quota." },
          { status: 403 }
        );
      }

      // Consume one use
      const updated = await prisma.referralCode.update({
        where: { id: found.id },
        data: { uses: { increment: 1 } },
      });

      return createSuccessResponse({
        ok: true,
        message: "Exclusive access granted!",
        code: updated.code,
        sponsor: found.user?.name,
      });
    }

    // Fallback mode
    const found = fallbackCodes.find((c) => c.code === raw);
    if (!found) {
      return NextResponse.json(
        { ok: false, reason: "This code does not exist. Please check with your sponsor." },
        { status: 404 }
      );
    }
    if (found.status === "Révoqué" || found.status === "Revoked") {
      return NextResponse.json(
        { ok: false, reason: "This access code has been revoked." },
        { status: 403 }
      );
    }
    if (found.uses >= found.limit) {
      return NextResponse.json(
        { ok: false, reason: "This invite code has reached its usage quota." },
        { status: 403 }
      );
    }

    return createSuccessResponse({
      ok: true,
      message: "Exclusive access granted!",
      code: found.code,
      source: "mock",
    });
  } catch (error) {
    console.error("POST /api/referral/validate error:", error);
    return NextResponse.json(
      { ok: false, reason: "Server error during referral code validation.", error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true, message: "Access revoked." });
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
