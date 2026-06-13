import { NextResponse } from "next/server";
import { createRazorpayClient } from "@/lib/razorpay";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const amountValue = Number(body.amount ?? 18950);

    if (!Number.isFinite(amountValue) || amountValue <= 0) {
      return NextResponse.json({ error: "A valid amount is required." }, { status: 400 });
    }

    const amount = Math.round(amountValue * 100);
    const razorpay = createRazorpayClient();

    const publicKey =
      process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? process.env.RAZORPAY_KEY_ID ?? "";

    if (!razorpay) {
      return NextResponse.json({
        mode: "demo",
        message: "Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to enable live checkout.",
        keyId: publicKey,
        order: {
          id: `order_demo_${Date.now()}`,
          amount,
          currency: "INR",
          receipt: String(body.receipt ?? "kapstone-booking")
        }
      });
    }

    const order = await razorpay.orders.create({
      amount,
      currency: "INR",
      receipt: String(body.receipt ?? `kapstone_${Date.now()}`),
      notes: {
        company: "Kapstone Tours & Travels",
        service: String(body.service ?? "Flight booking")
      }
    });

    return NextResponse.json({ mode: "live", keyId: publicKey, order });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to create payment order." },
      { status: 500 }
    );
  }
}
