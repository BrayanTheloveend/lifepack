import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { createClient } from "@supabase/supabase-js";

const EXPORT_DIR = path.resolve("supabase-export");
const STORAGE_DIR = path.join(EXPORT_DIR, "storage");
const BUCKET_NAME = "products";

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DIRECT_URL || process.env.DATABASE_URL,
    },
  },
});

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function listAllFiles(bucket, prefix = "") {
  const results = [];
  let offset = 0;
  const limit = 100;

  while (true) {
    const { data, error } = await supabase.storage.from(bucket).list(prefix, {
      limit,
      offset,
      sortBy: { column: "name", order: "asc" },
    });
    if (error) throw new Error(`Storage list error at "${prefix}": ${error.message}`);
    if (!data || data.length === 0) break;

    for (const item of data) {
      const fullPath = prefix ? `${prefix}/${item.name}` : item.name;
      if (item.id === null) {
        // Folder
        const nested = await listAllFiles(bucket, fullPath);
        results.push(...nested);
      } else {
        results.push({
          path: fullPath,
          id: item.id,
          metadata: item.metadata || {},
          updated_at: item.updated_at,
        });
      }
    }

    if (data.length < limit) break;
    offset += limit;
  }

  return results;
}

async function main() {
  fs.mkdirSync(STORAGE_DIR, { recursive: true });

  console.log("1. Exporting PostgreSQL tables via Prisma...");
  const users = await prisma.user.findMany({ orderBy: { createdAt: "asc" } });
  const referralCodes = await prisma.referralCode.findMany({ orderBy: { createdAt: "asc" } });
  const products = await prisma.product.findMany({ orderBy: { createdAt: "asc" } });
  const productMedia = await prisma.productMedia.findMany({ orderBy: { createdAt: "asc" } });
  const promotions = await prisma.promotion.findMany({ orderBy: { createdAt: "asc" } });
  const orders = await prisma.order.findMany({ orderBy: { createdAt: "asc" } });
  const orderItems = await prisma.orderItem.findMany({ orderBy: { createdAt: "asc" } });

  const dbBackup = {
    exportedAt: new Date().toISOString(),
    sourceSupabaseUrl: supabaseUrl,
    counts: {
      users: users.length,
      referralCodes: referralCodes.length,
      products: products.length,
      productMedia: productMedia.length,
      promotions: promotions.length,
      orders: orders.length,
      orderItems: orderItems.length,
    },
    data: {
      users,
      referralCodes,
      products,
      productMedia,
      promotions,
      orders,
      orderItems,
    },
  };

  const dbOutPath = path.join(EXPORT_DIR, "database_backup.json");
  fs.writeFileSync(dbOutPath, JSON.stringify(dbBackup, null, 2), "utf8");
  console.log("Database exported:", dbBackup.counts);

  console.log(`2. Listing files in Supabase Storage bucket "${BUCKET_NAME}"...`);
  const files = await listAllFiles(BUCKET_NAME);
  console.log(`Found ${files.length} file(s) in bucket "${BUCKET_NAME}".`);

  let downloaded = 0;
  let failed = 0;
  const manifest = [];

  for (const file of files) {
    const destPath = path.join(STORAGE_DIR, BUCKET_NAME, file.path);
    fs.mkdirSync(path.dirname(destPath), { recursive: true });

    const { data: blob, error } = await supabase.storage.from(BUCKET_NAME).download(file.path);
    if (error || !blob) {
      console.error(`Failed to download ${file.path}:`, error?.message || "Empty blob");
      failed++;
      continue;
    }

    const arrayBuffer = await blob.arrayBuffer();
    fs.writeFileSync(destPath, Buffer.from(arrayBuffer));
    downloaded++;
    manifest.push({
      bucket: BUCKET_NAME,
      path: file.path,
      contentType: file.metadata?.mimetype || "application/octet-stream",
      size: arrayBuffer.byteLength,
    });
  }

  fs.writeFileSync(
    path.join(EXPORT_DIR, "storage_manifest.json"),
    JSON.stringify({ exportedAt: new Date().toISOString(), bucket: BUCKET_NAME, files: manifest }, null, 2),
    "utf8"
  );

  console.log(`Storage export finished: ${downloaded} downloaded, ${failed} failed.`);
}

main()
  .catch((err) => {
    console.error("Export failed:", err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
