import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { products as fallbackProducts } from "@/data/products";
import { verifyAdminSession } from "@/lib/auth-admin";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const cat = searchParams.get("cat");
    const q = searchParams.get("q");
    const sort = searchParams.get("sort");
    const status = searchParams.get("status") || "Actif";

    // 1. Prisma query if database is configured
    if (process.env.DATABASE_URL) {
      const where = {};
      if (status !== "all") where.status = status;
      if (cat && cat !== "Tout" && cat !== "All") where.category = cat;
      if (q && q.trim()) {
        const query = q.trim();
        where.OR = [
          { name: { contains: query, mode: "insensitive" } },
          { latin: { contains: query, mode: "insensitive" } },
          { tagline: { contains: query, mode: "insensitive" } },
        ];
      }

      let orderBy = { createdAt: "desc" };
      if (sort === "asc") orderBy = { price: "asc" };
      if (sort === "desc") orderBy = { price: "desc" };
      if (sort === "name") orderBy = { name: "asc" };

      const products = await prisma.product.findMany({
        where,
        orderBy,
        include: {
          media: {
            orderBy: { position: "asc" },
          },
        },
      });

      return NextResponse.json({ success: true, data: products });
    }

    // 2. Fallback mock if database URL is missing
    let filtered = fallbackProducts.filter((p) => (status === "all" ? true : p.status === status));
    if (cat && cat !== "Tout" && cat !== "All") filtered = filtered.filter((p) => p.category === cat);
    if (q && q.trim()) {
      const query = q.trim().toLowerCase();
      filtered = filtered.filter(
        (p) => p.name.toLowerCase().includes(query) || (p.latin && p.latin.toLowerCase().includes(query))
      );
    }
    if (sort === "asc") filtered.sort((a, b) => a.price - b.price);
    if (sort === "desc") filtered.sort((a, b) => b.price - a.price);
    if (sort === "name") filtered.sort((a, b) => a.name.localeCompare(b.name, "en"));

    return NextResponse.json({ success: true, data: filtered, source: "mock" });
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to retrieve products", error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const isAuthed = await verifyAdminSession();
    if (!isAuthed) {
      return NextResponse.json(
        { success: false, message: "Unauthorized: Administrator privileges required to create products." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      id,
      name,
      latin,
      category,
      kind,
      price,
      comparePrice,
      weight,
      stock,
      status,
      badge,
      origin,
      image,
      tagline,
      description,
      uses,
      preparation,
      precautions,
      media,
      isNew,
    } = body;

    if (!name || price === undefined || price === null || !weight) {
      return NextResponse.json(
        { success: false, message: "Product name, price, and unit weight are required." },
        { status: 400 }
      );
    }

    // Check if this is an update to an existing product
    let existing = null;
    if (!isNew) {
      if (id && !id.startsWith("p")) {
        existing = await prisma.product.findUnique({ where: { id } });
      }
      if (!existing && body.slug) {
        existing = await prisma.product.findUnique({ where: { slug: body.slug } });
      }
    }

    if (existing) {
      // Perform UPDATE
      const updatedProduct = await prisma.product.update({
        where: { id: existing.id },
        data: {
          name,
          slug: body.slug || existing.slug,
          latin: latin !== undefined ? latin : existing.latin,
          category: category || existing.category,
          kind: kind || existing.kind,
          price: Number(price),
          comparePrice: comparePrice ? Number(comparePrice) : null,
          weight: weight || existing.weight,
          stock: stock !== undefined ? Number(stock) : existing.stock,
          status: status || existing.status,
          badge: badge !== undefined ? badge : existing.badge,
          origin: origin || existing.origin,
          image: image || existing.image,
          tagline: tagline || existing.tagline,
          description: description !== undefined ? description : existing.description,
          uses: Array.isArray(uses) ? uses : existing.uses,
          preparation: preparation !== undefined ? preparation : existing.preparation,
          precautions: precautions !== undefined ? precautions : existing.precautions,
        },
      });

      // Update media if provided
      if (Array.isArray(media)) {
        await prisma.productMedia.deleteMany({ where: { productId: existing.id } });
        if (media.length > 0) {
          await prisma.productMedia.createMany({
            data: media.map((m, idx) => ({
              productId: existing.id,
              type: m.type || "image",
              url: m.url,
              poster: m.poster || null,
              label: m.label || null,
              position: idx,
            })),
          });
        }
      }

      const refreshed = await prisma.product.findUnique({
        where: { id: existing.id },
        include: { media: { orderBy: { position: "asc" } } },
      });

      return NextResponse.json({ success: true, data: refreshed });
    }

    // Otherwise, create a NEW product with a collision-free slug
    let baseSlug = (body.slug || name)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");

    if (!baseSlug) baseSlug = `product-${Date.now()}`;

    let uniqueSlug = baseSlug;
    let counter = 1;
    while (await prisma.product.findUnique({ where: { slug: uniqueSlug } })) {
      uniqueSlug = `${baseSlug}-${counter}`;
      counter++;
    }

    const newProduct = await prisma.product.create({
      data: {
        name,
        slug: uniqueSlug,
        latin: latin || "",
        category: category || "Flowers",
        kind: kind || "pinnate",
        price: Number(price),
        comparePrice: comparePrice ? Number(comparePrice) : null,
        weight: weight || "3.5 g",
        stock: stock !== undefined ? Number(stock) : 0,
        status: status || "Actif",
        badge: badge || null,
        origin: origin || "California, USA",
        image: image || "",
        tagline: tagline || "",
        description: description || "",
        uses: Array.isArray(uses) && uses.length > 0 ? uses : ["Adult Use (21+)"],
        preparation: preparation || "",
        precautions: precautions || "For adult use only (21+). Keep out of reach of children and pets.",
        media:
          media && media.length > 0
            ? {
                create: media.map((m, idx) => ({
                  type: m.type || "image",
                  url: m.url,
                  poster: m.poster || null,
                  label: m.label || null,
                  position: idx,
                })),
              }
            : undefined,
      },
      include: {
        media: true,
      },
    });

    return NextResponse.json({ success: true, data: newProduct }, { status: 201 });
  } catch (error) {
    console.error("POST /api/products error:", error);
    return NextResponse.json(
      { success: false, message: "Error saving product", error: error.message },
      { status: 500 }
    );
  }
}
