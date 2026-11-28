import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { products as fallbackProducts } from "@/data/products";

export async function GET(request, { params }) {
  try {
    const { slug } = await params;

    if (process.env.DATABASE_URL) {
      const product = await prisma.product.findUnique({
        where: { slug },
        include: {
          media: {
            orderBy: { position: "asc" },
          },
        },
      });

      if (!product) {
        return NextResponse.json(
          { success: false, message: "Plante introuvable." },
          { status: 404 }
        );
      }

      // Récupérer des plantes suggérées de la même catégorie
      const related = await prisma.product.findMany({
        where: {
          category: product.category,
          id: { not: product.id },
          status: "Actif",
        },
        take: 4,
        include: {
          media: true,
        },
      });

      return NextResponse.json({ success: true, data: product, related });
    }

    const fallback = fallbackProducts.find((p) => p.slug === slug);
    if (!fallback) {
      return NextResponse.json(
        { success: false, message: "Plante introuvable." },
        { status: 404 }
      );
    }

    const related = fallbackProducts
      .filter((p) => p.category === fallback.category && p.id !== fallback.id)
      .slice(0, 4);

    return NextResponse.json({ success: true, data: fallback, related, source: "mock" });
  } catch (error) {
    console.error(`Erreur GET /api/products/[slug] :`, error);
    return NextResponse.json(
      { success: false, message: "Erreur serveur", error: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  try {
    const { slug } = await params;
    const body = await request.json();
    const { media, ...rest } = body;

    const existing = await prisma.product.findUnique({ where: { slug } });
    if (!existing) {
      return NextResponse.json({ success: false, message: "Plante introuvable" }, { status: 404 });
    }

    const updated = await prisma.product.update({
      where: { slug },
      data: {
        ...rest,
        price: rest.price !== undefined ? Number(rest.price) : undefined,
        comparePrice: rest.comparePrice ? Number(rest.comparePrice) : null,
        stock: rest.stock !== undefined ? Number(rest.stock) : undefined,
      },
    });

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

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error(`Erreur PUT /api/products/[slug] :`, error);
    return NextResponse.json(
      { success: false, message: "Impossible de modifier la plante", error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const { slug } = await params;
    await prisma.product.delete({
      where: { slug },
    });
    return NextResponse.json({ success: true, message: "Plante supprimée." });
  } catch (error) {
    console.error(`Erreur DELETE /api/products/[slug] :`, error);
    return NextResponse.json(
      { success: false, message: "Impossible de supprimer la plante", error: error.message },
      { status: 500 }
    );
  }
}
