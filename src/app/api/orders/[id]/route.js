import { NextResponse } from "next/navigation";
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
          { success: false, message: "Commande introuvable." },
          { status: 404 }
        );
      }

      return NextResponse.json({ success: true, data: order });
    }

    return NextResponse.json({ success: false, message: "Mode simulé." });
  } catch (error) {
    console.error(`Erreur GET /api/orders/[id] :`, error);
    return NextResponse.json(
      { success: false, message: "Erreur serveur", error: error.message },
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
    console.error(`Erreur PATCH /api/orders/[id] :`, error);
    return NextResponse.json(
      { success: false, message: "Impossible de modifier la commande", error: error.message },
      { status: 500 }
    );
  }
}
