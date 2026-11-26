import { PrismaClient } from "@prisma/client";
import { products } from "../src/data/products.js";
import { users } from "../src/data/users.js";
import { codes } from "../src/data/codes.js";
import { promotions } from "../src/data/promotions.js";

const prisma = new PrismaClient();

async function main() {
  if (
    !process.env.DATABASE_URL ||
    process.env.DATABASE_URL.includes("[YOUR-PROJECT-REF]") ||
    process.env.DATABASE_URL.includes("[YOUR-PASSWORD]")
  ) {
    console.error(`
⚠️  DATABASE_URL non configurée dans le fichier .env !

Pour initialiser votre base de données Supabase :
1. Ouvrez votre projet Supabase (https://supabase.com/dashboard)
2. Allez dans Project Settings > Database > Connection string (URI)
3. Renseignez votre DATABASE_URL et DIRECT_URL dans le fichier .env
4. Créez d'abord les tables avec :
   npx prisma db push
5. Lancez ensuite le seed avec :
   npm run db:seed
`);
    process.exit(1);
  }

  console.log("🌱 Début de l'initialisation de la base de données Supabase...");

  // 1. Nettoyage ordonné
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.productMedia.deleteMany();
  await prisma.product.deleteMany();
  await prisma.promotion.deleteMany();
  await prisma.referralCode.deleteMany();
  await prisma.user.deleteMany();

  console.log("✨ Tables nettoyées avec succès.");

  // 2. Insertion des utilisateurs
  const userMap = new Map();
  for (const u of users) {
    const created = await prisma.user.create({
      data: {
        id: u.id,
        name: u.name,
        email: u.email,
        phone: u.phone,
        city: u.city,
        role: u.role || "CLIENT",
        joinedAt: new Date(u.joinedAt),
      },
    });
    userMap.set(u.id, created);
  }
  console.log(`✅ ${users.length} utilisateurs insérés.`);

  // 3. Liaison du parrainage entre utilisateurs
  for (const u of users) {
    if (u.sponsorId) {
      await prisma.user.update({
        where: { id: u.id },
        data: { sponsorId: u.sponsorId },
      });
    }
  }

  // 4. Insertion des codes de parrainage
  for (const c of codes) {
    await prisma.referralCode.create({
      data: {
        code: c.code,
        userId: c.ownerId || null,
        uses: c.uses || 0,
        limit: c.limit || 3,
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

  // 6. Insertion des produits et de leur galerie média (photos et vidéos)
  for (const p of products) {
    const createdProduct = await prisma.product.create({
      data: {
        id: p.id,
        slug: p.slug,
        name: p.name,
        latin: p.latin,
        category: p.category,
        kind: p.kind || "pinnate",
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
  console.log(`✅ ${products.length} produits avec leurs galeries (images et vidéos) insérés.`);

  console.log("🎉 Initialisation terminée avec succès !");
}

main()
  .catch((e) => {
    console.error("❌ Erreur pendant le seeding :", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
