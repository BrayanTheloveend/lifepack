import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { computeTotals, computeShipping } from "@/lib/pricing";
import { sendOrderConfirmationEmail } from "@/lib/mail";
import { ADMIN_COOKIE } from "@/app/api/auth/admin/route";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    // If requesting all orders without a specific userId, verify admin privileges
    if (!userId) {
      const cookieStore = await cookies();
      const session = cookieStore.get(ADMIN_COOKIE)?.value;
      if (session !== "1") {
        return NextResponse.json(
          { success: false, message: "Unauthorized. Administrator session required." },
          { status: 401 }
        );
      }
    }

    if (process.env.DATABASE_URL) {
      const where = userId ? { userId } : {};
      const orders = await prisma.order.findMany({
        where,
        orderBy: { createdAt: "desc" },
        include: {
          items: {
            include: { product: true },
          },
          user: {
            select: { id: true, name: true, email: true },
          },
        },
      });

      return NextResponse.json({ success: true, data: orders });
    }

    return NextResponse.json({ success: true, data: [] });
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to retrieve orders", error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, email, name, phone, lines, promoCode, city, address, note, payment, shippingMethod } = body;

    const isOvernight =
      shippingMethod === "overnight" ||
      (typeof shippingMethod === "string" && shippingMethod.toLowerCase().includes("overnight"));

    if (!lines || lines.length === 0) {
      return NextResponse.json(
        { success: false, message: "Your cart is empty." },
        { status: 400 }
      );
    }

    if (!city || !address) {
      return NextResponse.json(
        { success: false, message: "City and delivery street address are required." },
        { status: 400 }
      );
    }

    if (process.env.DATABASE_URL) {
      // 1. Calculate subtotal based on database prices
      const productIds = lines.map((l) => l.productId);
      const dbProducts = await prisma.product.findMany({
        where: { id: { in: productIds } },
      });

      const productMap = new Map(dbProducts.map((p) => [p.id, p]));
      let subtotal = 0;
      const orderItemsData = [];

      for (const line of lines) {
        const prod = productMap.get(line.productId);
        if (!prod) {
          return NextResponse.json(
            { success: false, message: `Product not found for item ${line.productId}` },
            { status: 400 }
          );
        }
        if (prod.stock < line.qty) {
          return NextResponse.json(
            { success: false, message: `Insufficient inventory for ${prod.name} (${prod.stock} remaining)` },
            { status: 400 }
          );
        }
        subtotal += prod.price * line.qty;
        orderItemsData.push({
          productId: prod.id,
          qty: line.qty,
          price: prod.price,
        });
      }

      // 2. Verify promotion code
      let promo = null;
      if (promoCode) {
        promo = await prisma.promotion.findUnique({
          where: { code: promoCode.trim().toUpperCase() },
        });
      }

      const totals = computeTotals(subtotal, promo);
      const finalShipping = computeShipping(shippingMethod, subtotal, promo);
      const finalTotal = Math.max(0, totals.subtotal - totals.discount + finalShipping);
      const shippingLabel = isOvernight
        ? "Overnight Priority (Next Day Guaranteed · $55)"
        : `Regular Delivery (USPS/UPS · 2-3 Days · $${finalShipping})`;

      // 3. Resolve or create client User account before order creation
      let clientUser = null;
      let generatedPassword = null;
      const targetEmail = (email || body.email || "").trim().toLowerCase();

      if (userId && userId !== "guest") {
        clientUser = await prisma.user.findUnique({ where: { id: userId } });
      }

      if (!clientUser && targetEmail) {
        clientUser = await prisma.user.findFirst({
          where: { email: { equals: targetEmail, mode: "insensitive" } },
        });

        if (!clientUser) {
          generatedPassword = "LIFE-" + Math.floor(1000 + Math.random() * 9000);
          clientUser = await prisma.user.create({
            data: {
              name: name || "Lifepack Member",
              email: targetEmail,
              phone: phone || null,
              city: city || null,
              address: address || null,
              password: generatedPassword,
              role: "CLIENT",
            },
          });
        } else if (!clientUser.password) {
          generatedPassword = "LIFE-" + Math.floor(1000 + Math.random() * 9000);
          clientUser = await prisma.user.update({
            where: { id: clientUser.id },
            data: { password: generatedPassword },
          });
        }
      }

      if (!clientUser) {
        const guestEmail = `guest_${Date.now()}_${Math.floor(Math.random() * 10000)}@lifepack.local`;
        clientUser = await prisma.user.create({
          data: {
            name: name || "Guest Customer",
            email: guestEmail,
            phone: phone || null,
            city: city || null,
            address: address || null,
            role: "CLIENT",
          },
        });
      }

      // 4. Generate incremental order number
      const lastOrder = await prisma.order.findFirst({
        orderBy: { createdAt: "desc" },
        select: { orderNumber: true },
      });

      let nextNum = 1001;
      if (lastOrder && (lastOrder.orderNumber.startsWith("LP-") || lastOrder.orderNumber.startsWith("HB-"))) {
        const parsed = parseInt(lastOrder.orderNumber.slice(3), 10);
        if (!isNaN(parsed)) nextNum = parsed + 1;
      }
      const orderNumber = `LP-${nextNum}`;

      // 5. Prisma transaction
      const order = await prisma.$transaction(async (tx) => {
        // Decrement stock
        for (const line of lines) {
          await tx.product.update({
            where: { id: line.productId },
            data: { stock: { decrement: line.qty } },
          });
        }

        // Increment promo uses
        if (promo) {
          await tx.promotion.update({
            where: { id: promo.id },
            data: { uses: { increment: 1 } },
          });
        }

        const orderNote = note || `[Delivery: ${shippingLabel}]`;
        return tx.order.create({
          data: {
            orderNumber,
            userId: clientUser.id,
            status: "À préparer",
            subtotal: totals.subtotal,
            discount: totals.discount,
            shipping: finalShipping,
            total: finalTotal,
            promoCode: promo?.code || null,
            payment: payment || "Direct Crypto (USDT & BTC)",
            paid: false,
            city,
            address,
            note: orderNote,
            items: {
              create: orderItemsData,
            },
          },
          include: {
            items: {
              include: { product: true },
            },
          },
        });
      });

      // 6. Send order confirmation email
      try {
        await sendOrderConfirmationEmail({
          order: {
            ...order,
            shippingMethod: shippingLabel,
          },
          user: clientUser,
          items: order.items,
          clientPassword: generatedPassword,
        });
      } catch (mailErr) {
        console.warn("Order email delivery notice:", mailErr.message);
      }

      return NextResponse.json(
        {
          success: true,
          data: order,
          accountCreated: Boolean(generatedPassword),
        },
        { status: 201 }
      );
    }

    // Fallback simulation
    const simShipping = computeShipping(shippingMethod, lines.reduce((acc, l) => acc + (l.price * l.qty), 0), null);
    const fallbackOrder = {
      id: `LP-${Math.floor(1000 + Math.random() * 9000)}`,
      orderNumber: `LP-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toISOString(),
      ...body,
      shipping: simShipping,
      shippingMethod: isOvernight ? "Overnight Priority (Next Day Guaranteed · $55)" : "Regular Delivery (USPS/UPS · 2-3 Days)",
      status: "À préparer",
    };
    try {
      await sendOrderConfirmationEmail({
        order: fallbackOrder,
        user: { name: name || "Customer", email: email || body.email, phone },
        items: lines,
      });
    } catch (e) {}

    return NextResponse.json({ success: true, data: fallbackOrder, source: "mock" }, { status: 201 });
  } catch (error) {
    console.error("POST /api/orders error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to process order", error: error.message },
      { status: 500 }
    );
  }
}
