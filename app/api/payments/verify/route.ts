import { createHmac, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const orderId = String(body.orderId ?? "");
    const paymentId = String(body.paymentId ?? "");
    const signature = String(body.signature ?? "");

    if (!orderId || !paymentId) {
      return NextResponse.json({ error: "Payment details are incomplete." }, { status: 400 });
    }

    if (signature === "demo" || orderId.startsWith("order_demo_")) {
      return NextResponse.json({
        verified: true,
        mode: "demo",
        paymentId,
        orderId
      });
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      return NextResponse.json({ error: "Razorpay secret is not configured." }, { status: 503 });
    }

    const expected = createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest("hex");
    const provided = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expected);

    if (provided.length !== expectedBuffer.length || !timingSafeEqual(provided, expectedBuffer)) {
      return NextResponse.json({ error: "Payment verification failed." }, { status: 400 });
    }

    return NextResponse.json({
      verified: true,
      mode: "live",
      paymentId,
      orderId
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to verify payment." },
      { status: 500 }
    );
  }
}
