import { NextResponse } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { products as fallbackProducts } from "@/data/products";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const cat = searchParams.get("cat");
    const q = searchParams.get("q");
    const sort = searchParams.get("sort");
    const status = searchParams.get("status") || "Actif";

    // 1. Requête Prisma si la base de données est configurée
    if (process.env.DATABASE_URL) {
      const where = {};
      if (status !== "all") where.status = status;
      if (cat && cat !== "Tout") where.category = cat;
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

    // 2. Mode secours fluide si .env n'est pas encore renseigné
    let filtered = fallbackProducts.filter((p) => (status === "all" ? true : p.status === status));
    if (cat && cat !== "Tout") filtered = filtered.filter((p) => p.category === cat);
    if (q && q.trim()) {
      const query = q.trim().toLowerCase();
      filtered = filtered.filter(
        (p) => p.name.toLowerCase().includes(query) || p.latin.toLowerCase().includes(query)
      );
    }
    if (sort === "asc") filtered.sort((a, b) => a.price - b.price);
    if (sort === "desc") filtered.sort((a, b) => b.price - a.price);
    if (sort === "name") filtered.sort((a, b) => a.name.localeCompare(b.name, "fr"));

    return NextResponse.json({ success: true, data: filtered, source: "mock" });
  } catch (error) {
    console.error("Erreur GET /api/products :", error);
    return NextResponse.json(
      { success: false, message: "Impossible de récupérer les produits", error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const {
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
    } = body;

    if (!name || !price || !weight) {
      return NextResponse.json(
        { success: false, message: "Le nom, le prix et le conditionnement sont obligatoires." },
        { status: 400 }
      );
    }

    const slug =
      body.slug ||
      name
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");

    const newProduct = await prisma.product.create({
      data: {
        name,
        slug,
        latin: latin || "",
        category: category || "Feuilles",
        kind: kind || "pinnate",
        price: Number(price),
        comparePrice: comparePrice ? Number(comparePrice) : null,
        weight,
        stock: stock !== undefined ? Number(stock) : 0,
        status: status || "Actif",
        badge: badge || null,
        origin: origin || "Afrique de l'Ouest",
        image: image || "",
        tagline: tagline || "",
        description: description || "",
        uses: uses || [],
        preparation: preparation || "",
        precautions: precautions || "",
        media: media && media.length > 0 ? {
          create: media.map((m, idx) => ({
            type: m.type,
            url: m.url,
            poster: m.poster || null,
            label: m.label || null,
            position: idx,
          })),
        } : undefined,
      },
      include: {
        media: true,
      },
    });

    return NextResponse.json({ success: true, data: newProduct }, { status: 201 });
  } catch (error) {
    console.error("Erreur POST /api/products :", error);
    return NextResponse.json(
      { success: false, message: "Erreur lors de la création du produit", error: error.message },
      { status: 500 }
    );
  }
}
