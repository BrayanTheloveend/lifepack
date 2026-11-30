import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request, { params }) {
  try {
    const { id } = await params;

    if (process.env.DATABASE_URL) {
      const order = await prisma.order.findUnique({
        where: { id },
        include: {
          items: {
            include: { product: true },
          },
          user: true,
        },
      });

      if (!order) {
        return NextResponse.json(
          { success: false, message: "Order not found." },
          { status: 404 }
        );
      }

      return NextResponse.json({ success: true, data: order });
    }

    return NextResponse.json({ success: false, message: "Simulated mode." });
  } catch (error) {
    console.error(`GET /api/orders/[id] error:`, error);
    return NextResponse.json(
      { success: false, message: "Server error", error: error.message },
      { status: 500 }
    );
  }
}

export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status, paid } = body;

    const data = {};
    if (status !== undefined) data.status = status;
    if (paid !== undefined) data.paid = Boolean(paid);

    const updated = await prisma.order.update({
      where: { id },
      data,
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error(`PATCH /api/orders/[id] error:`, error);
    return NextResponse.json(
      { success: false, message: "Unable to update order", error: error.message },
      { status: 500 }
    );
  }
}
