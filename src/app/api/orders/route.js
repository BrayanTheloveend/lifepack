import { NextResponse } from "next/server";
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
    const { userId, email, name, phone, lines, promoCode, city, address, note, payment, shippingMethod } = body;

    const isOvernight = shippingMethod === "overnight" || (typeof shippingMethod === "string" && shippingMethod.toLowerCase().includes("overnight"));
    const extraShipping = isOvernight ? 55 : 0;
    const shippingLabel = isOvernight ? "Overnight Shipping (+$55)" : "Regular Delivery (USPS/UPS)";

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
      const finalShipping = totals.shipping + extraShipping;
      const finalTotal = Math.max(0, totals.subtotal - totals.discount + finalShipping);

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
        const orderNote = note || `[Livraison : ${shippingLabel}]`;
        return tx.order.create({
          data: {
            orderNumber,
            userId: userId || "guest",
            status: "À préparer",
            subtotal: totals.subtotal,
            discount: totals.discount,
            shipping: finalShipping,
            total: finalTotal,
            promoCode: promo?.code || null,
            payment: payment || "Carte bancaire",
            paid: payment === "Carte bancaire",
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

      // 5. Envoi du mail de confirmation avec Nodemailer et création éventuelle du compte avec mot de passe
      let clientUser = null;
      let generatedPassword = null;
      const targetEmail = (email || body.email || "").trim().toLowerCase();

      if (targetEmail) {
        clientUser = await prisma.user.findFirst({
          where: { email: { equals: targetEmail, mode: "insensitive" } },
        });

        if (!clientUser) {
          // Création automatique du compte client et génération du mot de passe
          generatedPassword = "HERBA-" + Math.floor(1000 + Math.random() * 9000);
          clientUser = await prisma.user.create({
            data: {
              name: name || "Client Herbaria",
              email: targetEmail,
              phone: phone || null,
              city: city || null,
              address: address || null,
              password: generatedPassword,
              role: "CLIENT",
            },
          });
          // Lier la commande au nouveau compte client
          await prisma.order.update({
            where: { id: order.id },
            data: { userId: clientUser.id },
          });
        } else if (!clientUser.password) {
          // Génération d'un mot de passe pour compte existant
          generatedPassword = "HERBA-" + Math.floor(1000 + Math.random() * 9000);
          clientUser = await prisma.user.update({
            where: { id: clientUser.id },
            data: { password: generatedPassword },
          });
        }
      }

      if (!clientUser) {
        clientUser = { name: name || "Client Herbaria", email: targetEmail, phone };
      }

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
        console.warn("Avertissement envoi mail commande:", mailErr.message);
      }

      return NextResponse.json({
        success: true,
        data: order,
        accountCreated: Boolean(generatedPassword),
      }, { status: 201 });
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
