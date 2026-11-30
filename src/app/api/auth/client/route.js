import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request) {
  try {
    const body = await request.json();
    const identifier = (body.identifier || "").trim();
    const password = (body.password || "").trim();

    if (!identifier) {
      return NextResponse.json(
        { success: false, message: "Please enter your email or member code." },
        { status: 400 }
      );
    }

    if (process.env.DATABASE_URL) {
      // 1. Search by email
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

      // 2. Search by referral / member code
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

      // 3. Search by phone or name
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
            message: "No account found matching this identifier. Please check your email or member code.",
          },
          { status: 404 }
        );
      }

      // 4. Verify password if account has a configured password
      if (user.password) {
        if (!password || user.password.toLowerCase() !== password.toLowerCase()) {
          return NextResponse.json(
            {
              success: false,
              message: "Incorrect password. Please verify and try again.",
            },
            { status: 401 }
          );
        }
      }

      const clientData = {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone || "",
        city: user.city || "",
        address: user.address || "",
        role: user.role,
        code: user.referralCode?.code || "LIFE-2026",
        joinedAt: user.joinedAt.toISOString(),
      };

      return NextResponse.json({ success: true, user: clientData });
    }

    // Fallback simulation
    return NextResponse.json({
      success: true,
      user: {
        id: "u1",
        name: "Alex Morgan",
        email: identifier.includes("@") ? identifier : "alex@example.com",
        phone: "+1 (351) 229-5271",
        city: "Los Angeles",
        role: "CLIENT",
        code: "LIFE-2026",
        joinedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("Error /api/auth/client:", error);
    return NextResponse.json(
      { success: false, message: "Client authentication error.", error: error.message },
      { status: 500 }
    );
  }
}
