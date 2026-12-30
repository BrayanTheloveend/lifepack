/**
 * Script d'importation vers un NOUVEAU projet Supabase.
 *
 * Usage :
 * 1. Mettez à jour votre fichier .env (ou passez les variables en ligne de commande) avec les identifiants du NOUVEAU projet :
 *    NEW_DIRECT_URL="postgresql://postgres.<ref>:<pass>@..."
 *    NEW_SUPABASE_URL="https://<new-ref>.supabase.co"
 *    NEW_SUPABASE_KEY="<new_service_role_or_publishable_key>"
 *
 * 2. Poussez le schéma Prisma sur la nouvelle base :
 *    DATABASE_URL="$NEW_DIRECT_URL" DIRECT_URL="$NEW_DIRECT_URL" npx prisma db push
 *
 * 3. Lancez l'importation :
 *    node scripts/supabase-import.mjs
 */

import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { createClient } from "@supabase/supabase-js";

const EXPORT_DIR = path.resolve("supabase-export");
const STORAGE_DIR = path.join(EXPORT_DIR, "storage", "products");
const BACKUP_FILE = path.join(EXPORT_DIR, "database_backup.json");
const BUCKET_NAME = "products";

const targetDbUrl = process.env.NEW_DIRECT_URL || process.env.DIRECT_URL;
const targetSupaUrl = process.env.NEW_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const targetSupaKey =
  process.env.NEW_SUPABASE_SERVICE_ROLE_KEY ||
  process.env.NEW_SUPABASE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!targetDbUrl) {
  console.error("Missing target database URL (NEW_DIRECT_URL or DIRECT_URL).");
  process.exit(1);
}

const prisma = new PrismaClient({
  datasources: { db: { url: targetDbUrl } },
});
const supabase = targetSupaUrl && targetSupaKey ? createClient(targetSupaUrl, targetSupaKey) : null;

function walkFiles(dir, baseDir = dir) {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkFiles(full, baseDir));
    } else {
      files.push({
        fullPath: full,
        relativePath: path.relative(baseDir, full).replace(/\\/g, "/"),
      });
    }
  }
  return files;
}

function guessMime(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const map = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".gif": "image/gif",
    ".mp4": "video/mp4",
    ".mov": "video/quicktime",
    ".webm": "video/webm",
  };
  return map[ext] || "application/octet-stream";
}

async function main() {
  if (!fs.existsSync(BACKUP_FILE)) {
    throw new Error(`Backup file not found: ${BACKUP_FILE}`);
  }

  const backup = JSON.parse(fs.readFileSync(BACKUP_FILE, "utf8"));
  const oldBaseUrl = (backup.sourceSupabaseUrl || "").replace(/\/$/, "");
  const newBaseUrl = targetSupaUrl.replace(/\/$/, "");

  const rewriteUrl = (val) => {
    if (!val || typeof val !== "string" || !oldBaseUrl) return val;
    return val.split(oldBaseUrl).join(newBaseUrl);
  };

  console.log("1. Importing database tables into target PostgreSQL...");
  const {
    users = [],
    referralCodes = [],
    products = [],
    productMedia = [],
    promotions = [],
    orders = [],
    orderItems = [],
  } = backup.data;

  // 1. Users (two passes if sponsorId references another user)
  for (const u of users) {
    const { sponsorId: _s, ...userWithoutSponsor } = u;
    await prisma.user.upsert({
      where: { id: u.id },
      update: userWithoutSponsor,
      create: userWithoutSponsor,
    });
  }
  for (const u of users) {
    if (u.sponsorId) {
      await prisma.user.update({
        where: { id: u.id },
        data: { sponsorId: u.sponsorId },
      });
    }
  }
  console.log(`   ✓ Users: ${users.length}`);

  // 2. ReferralCodes
  for (const rc of referralCodes) {
    await prisma.referralCode.upsert({
      where: { id: rc.id },
      update: rc,
      create: rc,
    });
  }
  console.log(`   ✓ ReferralCodes: ${referralCodes.length}`);

  // 3. Products (with rewritten Supabase URLs)
  for (const p of products) {
    const cleanP = { ...p, image: rewriteUrl(p.image) };
    await prisma.product.upsert({
      where: { id: cleanP.id },
      update: cleanP,
      create: cleanP,
    });
  }
  console.log(`   ✓ Products: ${products.length}`);

  // 4. ProductMedia (with rewritten Supabase URLs)
  for (const m of productMedia) {
    const cleanM = {
      ...m,
      url: rewriteUrl(m.url),
      poster: rewriteUrl(m.poster),
    };
    await prisma.productMedia.upsert({
      where: { id: cleanM.id },
      update: cleanM,
      create: cleanM,
    });
  }
  console.log(`   ✓ ProductMedia: ${productMedia.length}`);

  // 5. Promotions
  for (const promo of promotions) {
    await prisma.promotion.upsert({
      where: { id: promo.id },
      update: promo,
      create: promo,
    });
  }
  console.log(`   ✓ Promotions: ${promotions.length}`);

  // 6. Orders
  for (const o of orders) {
    await prisma.order.upsert({
      where: { id: o.id },
      update: o,
      create: o,
    });
  }
  console.log(`   ✓ Orders: ${orders.length}`);

  // 7. OrderItems
  for (const item of orderItems) {
    await prisma.orderItem.upsert({
      where: { id: item.id },
      update: item,
      create: item,
    });
  }
  console.log(`   ✓ OrderItems: ${orderItems.length}`);

  // 8. Upload local storage files if present and Supabase client is configured
  const localFiles = walkFiles(STORAGE_DIR);
  if (localFiles.length === 0) {
    console.log("2. No local storage files found in supabase-export/storage/products.");
    return;
  }
  if (!supabase) {
    console.log("2. Skipping storage upload (NEW_SUPABASE_SERVICE_ROLE_KEY / NEW_SUPABASE_KEY not set).");
    return;
  }

  console.log(`2. Uploading ${localFiles.length} storage file(s) to bucket "${BUCKET_NAME}"...`);
  let uploaded = 0;
  for (const f of localFiles) {
    const buffer = fs.readFileSync(f.fullPath);
    const { error } = await supabase.storage.from(BUCKET_NAME).upload(f.relativePath, buffer, {
      upsert: true,
      contentType: guessMime(f.fullPath),
      cacheControl: "3600",
    });
    if (error) {
      console.error(`   ✗ Failed ${f.relativePath}:`, error.message);
    } else {
      uploaded++;
    }
  }
  console.log(`   ✓ Storage upload complete: ${uploaded}/${localFiles.length}`);
}

main()
  .catch((err) => {
    console.error("Import failed:", err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
