import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const amount = Number(body.amount ?? 18950);

  if (!Number.isFinite(amount) || amount <= 0) {
    return NextResponse.json({ error: "A valid booking amount is required." }, { status: 400 });
  }

  return NextResponse.json({
    status: "confirmed",
    bookingId: `KAP-${Date.now()}`,
    createdAt: new Date().toISOString(),
    invoice: {
      number: `INV-${Date.now()}`,
      service: String(body.service ?? "Travel booking"),
      customer: String(body.customer ?? "Kapstone traveler"),
      amount,
      currency: "INR"
    },
    nextSteps: [
      "Send confirmation email",
      "Generate downloadable ticket or voucher",
      "Notify support team dashboard"
    ]
  });
}
