import { NextResponse } from "next/server";
import { searchTravelpayoutsFlights } from "@/lib/travelpayouts";
import { parseAirportCode, todayPlus } from "@/lib/travelData";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const adults = Number(body.adults ?? 1);
    const tripClass = body.tripClass === "C" || body.tripClass === "F" ? body.tripClass : "Y";

    const data = await searchTravelpayoutsFlights({
      origin: parseAirportCode(String(body.origin ?? "COK")),
      destination: parseAirportCode(String(body.destination ?? "DXB"), "DXB"),
      departureAt: String(body.departureAt ?? todayPlus(20)),
      returnAt: typeof body.returnAt === "string" && body.returnAt ? body.returnAt : undefined,
      adults: Number.isFinite(adults) ? adults : 1,
      tripClass
    });

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unable to search flights"
      },
      { status: 500 }
    );
  }
}
