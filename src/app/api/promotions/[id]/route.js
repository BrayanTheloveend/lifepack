import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAdminSession } from "@/lib/auth-admin";

export async function DELETE(request, { params }) {
  try {
    const isAuthed = await verifyAdminSession();
    if (!isAuthed) {
      return NextResponse.json(
        { success: false, message: "Unauthorized: Administrator privileges required to delete promotions." },
        { status: 401 }
      );
    }

    const { id } = await params;
    if (!id) {
      return NextResponse.json({ success: false, message: "ID is required." }, { status: 400 });
    }

    if (process.env.DATABASE_URL) {
      await prisma.promotion.delete({
        where: { id },
      });
    }

    return NextResponse.json({ success: true, message: "Promotion deleted." });
  } catch (error) {
    console.error(`DELETE /api/promotions/[id] error:`, error);
    return NextResponse.json(
      { success: false, message: "Unable to delete promotion", error: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  try {
    const isAuthed = await verifyAdminSession();
    if (!isAuthed) {
      return NextResponse.json(
        { success: false, message: "Unauthorized: Administrator privileges required to update promotions." },
        { status: 401 }
      );
    }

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
    console.error(`PUT /api/promotions/[id] error:`, error);
    return NextResponse.json(
      { success: false, message: "Unable to update promotion", error: error.message },
      { status: 500 }
    );
  }
}
