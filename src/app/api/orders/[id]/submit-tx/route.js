import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendPaymentConfirmationEmail } from "@/lib/mail";

export async function POST(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { txHash, currency = "Crypto" } = body;

    if (!txHash || typeof txHash !== "string" || !txHash.trim()) {
      return NextResponse.json(
        { success: false, message: "Transaction hash / ID is required." },
        { status: 400 }
      );
    }

    const cleanTx = txHash.trim();

    if (!process.env.DATABASE_URL) {
      return NextResponse.json({
        success: true,
        message: "Simulation mode: transaction recorded.",
        txHash: cleanTx,
      });
    }

    const order = await prisma.order.findFirst({
      where: {
        OR: [{ id }, { orderNumber: id }],
      },
      include: {
        items: { include: { product: true } },
        user: true,
      },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found." },
        { status: 404 }
      );
    }

    const appendNote = `\n[Crypto Payment Submitted: ${currency} | TxID: ${cleanTx} | Date: ${new Date().toISOString()}]`;
    const newNote = (order.note || "") + appendNote;

    const updated = await prisma.order.update({
      where: { id: order.id },
      data: {
        note: newNote,
        // Keep paid: false until administrator verifies transaction on the blockchain
      },
      include: {
        items: { include: { product: true } },
        user: true,
      },
    });

    if (updated.user?.email) {
      try {
        await sendPaymentConfirmationEmail({
          order: updated,
          user: updated.user,
          items: updated.items,
        });
      } catch (mailErr) {
        console.warn("Could not send payment confirmation email:", mailErr);
      }
    }

    return NextResponse.json({
      success: true,
      message: "Transaction hash successfully registered.",
      data: updated,
    });
  } catch (error) {
    console.error("POST /api/orders/[id]/submit-tx error:", error);
    return NextResponse.json(
      { success: false, message: "Server error", error: error.message },
      { status: 500 }
    );
  }
}
