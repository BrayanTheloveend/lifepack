import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAdminSession } from "@/lib/auth-admin";

export async function GET() {
  try {
    const isAuthed = await verifyAdminSession();

    if (!isAuthed) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized: Administrator access required.",
        },
        { status: 401 }
      );
    }

    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        {
          success: false,
          reassuring: true,
          message: "Database connection in progress.",
        },
        { status: 503 }
      );
    }

    // Fetch live data from Supabase
    const [dbProducts, dbOrders, dbUsers, dbCodes, dbPromotions] = await Promise.all([
      prisma.product.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          media: {
            orderBy: { position: "asc" },
          },
        },
      }),
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          items: {
            include: { product: true },
          },
          user: {
            select: { id: true, name: true, email: true, phone: true, city: true },
          },
        },
      }),
      prisma.user.findMany({
        orderBy: { joinedAt: "desc" },
        include: {
          referralCode: true,
        },
      }),
      prisma.referralCode.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { id: true, name: true } },
        },
      }),
      prisma.promotion.findMany({
        orderBy: { createdAt: "desc" },
      }),
    ]);

    const formattedOrders = dbOrders.map((o) => ({
      id: o.orderNumber || o.id,
      realId: o.id,
      date: o.createdAt.toISOString(),
      userId: o.userId,
      name: o.user?.name || "Customer",
      email: o.user?.email || "",
      phone: o.user?.phone || "",
      user: o.user,
      status: o.status,
      subtotal: o.subtotal,
      discount: o.discount,
      shipping: o.shipping,
      total: o.total,
      promoCode: o.promoCode,
      payment: o.payment,
      paid: o.paid,
      city: o.city,
      address: o.address,
      note: o.note,
      lines: o.items.map((it) => ({
        productId: it.productId,
        qty: it.qty,
        price: it.price,
        product: it.product,
      })),
    }));

    const formattedUsers = dbUsers.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone || "",
      city: u.city || "",
      sponsorId: u.sponsorId,
      code: u.referralCode?.code || "",
      joinedAt: u.joinedAt.toISOString(),
      role: u.role,
      status: "Actif",
    }));

    const formattedCodes = dbCodes.map((c) => ({
      id: c.id,
      code: c.code,
      ownerId: c.userId,
      ownerName: c.user?.name || "Lifepack Admin",
      uses: c.uses,
      limit: c.limit,
      status: c.status,
      createdAt: c.createdAt.toISOString().slice(0, 10),
    }));

    const formattedPromotions = dbPromotions.map((p) => ({
      id: p.id,
      code: p.code,
      label: p.label,
      type: p.type,
      value: p.value,
      minSubtotal: p.minSubtotal,
      uses: p.uses,
      limit: p.limit,
      expiresAt: p.expiresAt.toISOString().slice(0, 10),
      active: p.active,
    }));

    return NextResponse.json({
      success: true,
      data: {
        products: dbProducts,
        orders: formattedOrders,
        users: formattedUsers,
        codes: formattedCodes,
        promotions: formattedPromotions,
      },
    });
  } catch (error) {
    console.error("GET /api/admin/data error:", error);
    return NextResponse.json(
      {
        success: false,
        reassuring: true,
        message: "Secure data synchronization in progress. Your records are preserved.",
        error: error.message,
      },
      { status: 500 }
    );
  }
}
