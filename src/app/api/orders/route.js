import { NextResponse } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { computeTotals } from "@/lib/pricing";
import { sendOrderConfirmationEmail } from "@/lib/mail";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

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
    console.error("Erreur GET /api/orders :", error);
    return NextResponse.json(
      { success: false, message: "Impossible de récupérer les commandes", error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, email, name, phone, lines, promoCode, city, address, note, payment } = body;

    if (!lines || lines.length === 0) {
      return NextResponse.json(
        { success: false, message: "Le panier est vide." },
        { status: 400 }
      );
    }

    if (!city || !address) {
      return NextResponse.json(
        { success: false, message: "La ville et l'adresse de livraison sont requises." },
        { status: 400 }
      );
    }

    if (process.env.DATABASE_URL) {
      // 1. Calcul du sous-total basé sur les prix en base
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
            { success: false, message: `Plante introuvable pour l'article ${line.productId}` },
            { status: 400 }
          );
        }
        if (prod.stock < line.qty) {
          return NextResponse.json(
            { success: false, message: `Stock insuffisant pour ${prod.name} (${prod.stock} restant(s))` },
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

      // 2. Vérification promotion
      let promo = null;
      if (promoCode) {
        promo = await prisma.promotion.findUnique({
          where: { code: promoCode.trim().toUpperCase() },
        });
      }

      const totals = computeTotals(subtotal, promo);

      // 3. Génération du numéro de commande incrémental (ex: HB-1048)
      const lastOrder = await prisma.order.findFirst({
        orderBy: { createdAt: "desc" },
        select: { orderNumber: true },
      });

      let nextNum = 1001;
      if (lastOrder && lastOrder.orderNumber.startsWith("HB-")) {
        const parsed = parseInt(lastOrder.orderNumber.slice(3), 10);
        if (!isNaN(parsed)) nextNum = parsed + 1;
      }
      const orderNumber = `HB-${nextNum}`;

      // 4. Transaction Prisma : Création commande + Décrémentation stocks + Utilisation promo
      const order = await prisma.$transaction(async (tx) => {
        // Décrémenter les stocks
        for (const line of lines) {
          await tx.product.update({
            where: { id: line.productId },
            data: { stock: { decrement: line.qty } },
          });
        }

        // Incrémenter promo si utilisée
        if (promo) {
          await tx.promotion.update({
            where: { id: promo.id },
            data: { uses: { increment: 1 } },
          });
        }

        // Créer la commande et ses lignes
        return tx.order.create({
          data: {
            orderNumber,
            userId: userId || "guest",
            status: "À préparer",
            subtotal: totals.subtotal,
            discount: totals.discount,
            shipping: totals.shipping,
            total: totals.total,
            promoCode: promo?.code || null,
            payment: payment || "Carte bancaire",
            paid: payment === "Carte bancaire",
            city,
            address,
            note: note || null,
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

      // 5. Envoi du mail de confirmation avec Nodemailer
      let clientUser = null;
      if (userId && userId !== "guest") {
        clientUser = await prisma.user.findUnique({ where: { id: userId } }).catch(() => null);
      }
      if (!clientUser) {
        clientUser = { name: name || "Client Herbaria", email: email || body.email, phone };
      } else if (email && !clientUser.email) {
        clientUser.email = email;
      }

      try {
        await sendOrderConfirmationEmail({
          order,
          user: clientUser,
          items: order.items,
        });
      } catch (mailErr) {
        console.warn("Avertissement envoi mail commande:", mailErr.message);
      }

      return NextResponse.json({ success: true, data: order }, { status: 201 });
    }

    // Mode simulation si DB non configurée
    const fallbackOrder = {
      id: `HB-${Math.floor(1000 + Math.random() * 9000)}`,
      orderNumber: `HB-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toISOString(),
      ...body,
      status: "À préparer",
    };
    try {
      await sendOrderConfirmationEmail({
        order: fallbackOrder,
        user: { name: name || "Client", email: email || body.email, phone },
        items: lines,
      });
    } catch (e) {
      // simulation
    }
    return NextResponse.json({ success: true, data: fallbackOrder, source: "mock" }, { status: 201 });
  } catch (error) {
    console.error("Erreur POST /api/orders :", error);
    return NextResponse.json(
      { success: false, message: "Impossible d'enregistrer la commande", error: error.message },
      { status: 500 }
    );
  }
}
