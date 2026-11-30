import { PrismaClient } from "@prisma/client";
import { products } from "../src/data/products.js";
import { users } from "../src/data/users.js";
import { codes } from "../src/data/codes.js";
import { promotions } from "../src/data/promotions.js";

const prisma = new PrismaClient();


if (process.env.NODE_ENV === "production" && process.env.ALLOW_SEED !== "true") {
  console.error("Seed bloqué en production. Définissez ALLOW_SEED=true pour forcer.");
  process.exit(1);
}

if (!process.argv.includes("--confirm")) {
  console.error("Ajoutez --confirm pour exécuter le seed : npm run db:seed -- --confirm");
  process.exit(1);
}

async function main() {
  if (
    !process.env.DATABASE_URL ||
    process.env.DATABASE_URL.includes("[YOUR-PROJECT-REF]") ||
    process.env.DATABASE_URL.includes("[YOUR-PASSWORD]")
  ) {
    console.error(`⚠️ DATABASE_URL non configurée dans le fichier .env !`);
    process.exit(1);
  }

  console.log("🌱 Début de l'initialisation de la base de données Supabase...");

  // 1. Nettoyage ordonné des tables
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.productMedia.deleteMany();
  await prisma.product.deleteMany();
  await prisma.promotion.deleteMany();
  await prisma.referralCode.deleteMany();
  await prisma.user.deleteMany();

  console.log("✨ Tables nettoyées avec succès.");

  // 2. Insertion des utilisateurs (Comptes Administrateurs & Membres)
  const userMap = new Map();
  for (const u of users) {
    const created = await prisma.user.create({
      data: {
        id: u.id,
        name: u.name,
        email: u.email,
        password: u.password || "admin2026",
        phone: u.phone,
        city: u.city,
        role: u.role || "CLIENT",
        joinedAt: new Date(u.joinedAt || Date.now()),
      },
    });
    userMap.set(u.id, created);
  }
  console.log(`✅ ${users.length} utilisateurs (dont comptes Admin) insérés.`);

  // 3. Liaison du parrainage entre utilisateurs
  for (const u of users) {
    if (u.sponsorId && userMap.has(u.sponsorId)) {
      await prisma.user.update({
        where: { id: u.id },
        data: { sponsorId: u.sponsorId },
      });
    }
  }

  // 4. Insertion des codes de parrainage (en garantissant l'unicité de userId)
  const usedUserIds = new Set();
  for (const c of codes) {
    const targetUserId = c.ownerId && userMap.has(c.ownerId) && !usedUserIds.has(c.ownerId) ? c.ownerId : null;
    if (targetUserId) usedUserIds.add(targetUserId);

    await prisma.referralCode.create({
      data: {
        code: c.code,
        userId: targetUserId,
        uses: c.uses || 0,
        limit: c.limit || 10,
        status: c.status || "Actif",
      },
    });
  }
  console.log(`✅ ${codes.length} codes de parrainage insérés.`);

  // 5. Insertion des promotions
  for (const promo of promotions) {
    await prisma.promotion.create({
      data: {
        id: promo.id,
        code: promo.code,
        label: promo.label,
        type: promo.type,
        value: promo.value,
        minSubtotal: promo.minSubtotal || 0,
        uses: promo.uses || 0,
        limit: promo.limit || null,
        expiresAt: new Date(promo.expiresAt),
        active: promo.active ?? true,
      },
    });
  }
  console.log(`✅ ${promotions.length} promotions insérées.`);

  // 6. Insertion des produits de cannabis & galeries médias
  const createdProducts = [];
  for (const p of products) {
    const createdProduct = await prisma.product.create({
      data: {
        id: p.id,
        slug: p.slug,
        name: p.name,
        latin: p.latin,
        category: p.category,
        kind: p.kind || "flower",
        price: p.price,
        comparePrice: p.comparePrice || null,
        weight: p.weight,
        stock: p.stock,
        status: p.status || "Actif",
        badge: p.badge || null,
        origin: p.origin,
        image: p.image,
        tagline: p.tagline,
        description: p.description,
        uses: p.uses || [],
        preparation: p.preparation,
        precautions: p.precautions,
      },
    });
    createdProducts.push(createdProduct);

    if (p.media && p.media.length > 0) {
      for (let i = 0; i < p.media.length; i++) {
        const m = p.media[i];
        await prisma.productMedia.create({
          data: {
            productId: createdProduct.id,
            type: m.type,
            url: m.url,
            poster: m.poster || null,
            label: m.label || null,
            position: i,
          },
        });
      }
    }
  }
  console.log(`✅ ${products.length} produits de cannabis artisanaux avec galeries insérés.`);

  // 7. Insertion de commandes initiales pour activer le dashboard
  const sampleClient = users.find((u) => u.role === "CLIENT") || users[0];
  if (createdProducts.length >= 3) {
    const sampleOrders = [
      {
        orderNumber: "HB-1048",
        userId: sampleClient.id,
        status: "Livrée",
        subtotal: 135,
        discount: 10,
        shipping: 0,
        total: 125,
        payment: "USDT",
        paid: true,
        city: sampleClient.city,
        address: "742 Evergreen Terrace",
        note: "[Livraison : Regular Delivery (USPS/UPS)] Discreet vacuum-sealed package",
        items: [
          { productId: createdProducts[0].id, qty: 2, price: createdProducts[0].price },
          { productId: createdProducts[1].id, qty: 1, price: createdProducts[1].price },
        ],
      },
      {
        orderNumber: "HB-1049",
        userId: sampleClient.id,
        status: "À préparer",
        subtotal: 175,
        discount: 0,
        shipping: 55,
        total: 230,
        payment: "BTC",
        paid: true,
        city: "Denver, CO",
        address: "1600 Aspen Blvd",
        note: "[Livraison : Overnight Shipping (+$55)] High priority next day delivery",
        items: [
          { productId: createdProducts[2].id, qty: 1, price: createdProducts[2].price },
          { productId: createdProducts[5].id, qty: 1, price: createdProducts[5].price },
          { productId: createdProducts[6].id, qty: 1, price: createdProducts[6].price },
        ],
      },
    ];

    for (const o of sampleOrders) {
      await prisma.order.create({
        data: {
          orderNumber: o.orderNumber,
          userId: o.userId,
          status: o.status,
          subtotal: o.subtotal,
          discount: o.discount,
          shipping: o.shipping,
          total: o.total,
          payment: o.payment,
          paid: o.paid,
          city: o.city,
          address: o.address,
          note: o.note,
          items: {
            create: o.items.map((it) => ({
              productId: it.productId,
              qty: it.qty,
              price: it.price,
            })),
          },
        },
      });
    }
    console.log(`✅ ${sampleOrders.length} commandes initiales insérées.`);
  }

  console.log("🎉 Initialisation complète terminée avec succès !");
}

main()
  .catch((e) => {
    console.error("❌ Erreur pendant le seeding :", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
