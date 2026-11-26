import { NextResponse } from "next/navigation";
import { prisma } from "@/lib/prisma";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "userId requis." },
        { status: 400 }
      );
    }

    if (process.env.DATABASE_URL) {
      const code = await prisma.referralCode.findUnique({
        where: { userId },
      });

      const godchildren = await prisma.user.findMany({
        where: { sponsorId: userId },
        select: {
          id: true,
          name: true,
          city: true,
          joinedAt: true,
        },
      });

      return NextResponse.json({
        success: true,
        data: {
          code: code?.code || null,
          uses: code?.uses || 0,
          limit: code?.limit || 3,
          status: code?.status || "Inactif",
          godchildren,
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        code: "HERBA-PERSO",
        uses: 1,
        limit: 3,
        status: "Actif",
        godchildren: [],
      },
    });
  } catch (error) {
    console.error("Erreur GET /api/referral :", error);
    return NextResponse.json(
      { success: false, message: "Erreur serveur", error: error.message },
      { status: 500 }
    );
  }
}
