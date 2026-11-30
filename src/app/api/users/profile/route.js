import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { users as fallbackUsers } from "@/data/users";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, message: "User ID is required" }, { status: 400 });
    }

    if (process.env.DATABASE_URL) {
      const user = await prisma.user.findUnique({
        where: { id },
        include: {
          referralCode: true,
          orders: {
            orderBy: { createdAt: "desc" },
            include: {
              items: { include: { product: true } },
            },
          },
        },
      });

      if (!user) {
        return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
      }

      // Sanitize: never expose password hash
      const { password: _p, ...safeUser } = user;
      return NextResponse.json({ success: true, data: safeUser });
    }

    return NextResponse.json({ success: true, data: fallbackUsers[0], source: "mock" });
  } catch (error) {
    console.error("Erreur GET /api/users/profile :", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    const { id, name, email, phone, city, address } = body;

    if (!id) {
      return NextResponse.json({ success: false, message: "ID utilisateur requis" }, { status: 400 });
    }

    if (process.env.DATABASE_URL) {
      const updated = await prisma.user.update({
        where: { id },
        data: { name, email, phone, city, address },
      });
      return NextResponse.json({ success: true, data: updated });
    }

    return NextResponse.json({ success: true, data: body, source: "mock" });
  } catch (error) {
    console.error("Erreur PUT /api/users/profile :", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
