import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { products as fallbackProducts } from "@/data/products";
import { verifyAdminSession } from "@/lib/auth-admin";

// Helper to find a product by either id or slug
async function findProductByIdOrSlug(param) {
  if (!param) return null;
  return await prisma.product.findFirst({
    where: {
      OR: [{ id: param }, { slug: param }],
    },
    include: {
      media: {
        orderBy: { position: "asc" },
      },
    },
  });
}

export async function GET(request, { params }) {
  try {
    const { slug } = await params;

    if (process.env.DATABASE_URL) {
      const product = await findProductByIdOrSlug(slug);

      if (!product) {
        return NextResponse.json(
          { success: false, message: "Product not found." },
          { status: 404 }
        );
      }

      // Suggested products in the same category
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

    const fallback = fallbackProducts.find((p) => p.slug === slug || p.id === slug);
    if (!fallback) {
      return NextResponse.json(
        { success: false, message: "Product not found." },
        { status: 404 }
      );
    }

    const related = fallbackProducts
      .filter((p) => p.category === fallback.category && p.id !== fallback.id)
      .slice(0, 4);

    return NextResponse.json({ success: true, data: fallback, related, source: "mock" });
  } catch (error) {
    console.error(`GET /api/products/[slug] error:`, error);
    return NextResponse.json(
      { success: false, message: "Server error", error: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  try {
    const isAuthed = await verifyAdminSession();
    if (!isAuthed) {
      return NextResponse.json(
        { success: false, message: "Unauthorized: Administrator privileges required to update products." },
        { status: 401 }
      );
    }

    const { slug } = await params;
    const body = await request.json();
    const {
      media,
      id: _id,
      createdAt: _created,
      updatedAt: _updated,
      orderItems: _orders,
      ...rest
    } = body;

    const existing = await findProductByIdOrSlug(slug);
    if (!existing) {
      return NextResponse.json({ success: false, message: "Product not found" }, { status: 404 });
    }

    const updated = await prisma.product.update({
      where: { id: existing.id },
      data: {
        ...rest,
        price: rest.price !== undefined ? Number(rest.price) : undefined,
        comparePrice: rest.comparePrice ? Number(rest.comparePrice) : null,
        stock: rest.stock !== undefined ? Number(rest.stock) : undefined,
        uses: Array.isArray(rest.uses) ? rest.uses : existing.uses,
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

    const refreshed = await prisma.product.findUnique({
      where: { id: existing.id },
      include: { media: { orderBy: { position: "asc" } } },
    });

    return NextResponse.json({ success: true, data: refreshed });
  } catch (error) {
    console.error(`PUT /api/products/[slug] error:`, error);
    return NextResponse.json(
      { success: false, message: "Unable to update product", error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const isAuthed = await verifyAdminSession();
    if (!isAuthed) {
      return NextResponse.json(
        { success: false, message: "Unauthorized: Administrator privileges required to delete products." },
        { status: 401 }
      );
    }

    const { slug } = await params;
    const existing = await findProductByIdOrSlug(slug);

    if (!existing) {
      return NextResponse.json({ success: false, message: "Product not found" }, { status: 404 });
    }

    // Delete product media first
    await prisma.productMedia.deleteMany({ where: { productId: existing.id } });

    // Check if there are order items referencing this product
    const orderItemCount = await prisma.orderItem.count({ where: { productId: existing.id } });
    if (orderItemCount > 0) {
      // Archive instead of hard delete to preserve order history
      await prisma.product.update({
        where: { id: existing.id },
        data: { status: "Archivé" },
      });
      return NextResponse.json({
        success: true,
        message: "Product has associated orders; it has been safely archived.",
      });
    }

    await prisma.product.delete({
      where: { id: existing.id },
    });

    return NextResponse.json({ success: true, message: "Product deleted successfully." });
  } catch (error) {
    console.error(`DELETE /api/products/[slug] error:`, error);
    return NextResponse.json(
      { success: false, message: "Unable to delete product", error: error.message },
      { status: 500 }
    );
  }
}
