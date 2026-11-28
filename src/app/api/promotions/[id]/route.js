import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ success: false, message: "ID requis." }, { status: 400 });
    }

    if (process.env.DATABASE_URL) {
      await prisma.promotion.delete({
        where: { id },
      });
    }

    return NextResponse.json({ success: true, message: "Promotion supprimée." });
  } catch (error) {
    console.error(`Erreur DELETE /api/promotions/[id] :`, error);
    return NextResponse.json(
      { success: false, message: "Impossible de supprimer la promotion", error: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();

    if (process.env.DATABASE_URL) {
      const updated = await prisma.promotion.update({
        where: { id },
        data: {
          code: body.code ? body.code.trim().toUpperCase() : undefined,
          label: body.label,
          type: body.type,
          value: body.value !== undefined ? Number(body.value) : undefined,
          minSubtotal: body.minSubtotal !== undefined ? Number(body.minSubtotal) : undefined,
          limit: body.limit !== undefined ? (body.limit ? Number(body.limit) : null) : undefined,
          expiresAt: body.expiresAt ? new Date(body.expiresAt) : undefined,
          active: body.active !== undefined ? Boolean(body.active) : undefined,
        },
      });

      return NextResponse.json({ success: true, data: updated });
    }

    return NextResponse.json({ success: true, data: { id, ...body }, source: "mock" });
  } catch (error) {
    console.error(`Erreur PUT /api/promotions/[id] :`, error);
    return NextResponse.json(
      { success: false, message: "Impossible de modifier la promotion", error: error.message },
      { status: 500 }
    );
  }
}
