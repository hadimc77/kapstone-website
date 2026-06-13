import {
  getAirportLabel,
  getDemoFlightOffers,
  parseAirportCode,
  type FlightOffer,
  type FlightSearchInput
} from "@/lib/travelData";

type TravelpayoutsPrice = {
  airline?: string;
  flight_number?: string | number;
  origin?: string;
  destination?: string;
  departure_at?: string;
  return_at?: string;
  price?: number;
  transfers?: number;
  duration?: number;
  link?: string;
};

export type FlightSearchResponse = {
  mode: "live" | "demo";
  message: string;
  results: FlightOffer[];
};

function formatTime(value: string | undefined, fallback: string) {
  if (!value) return fallback;
  const match = value.match(/T(\d{2}):(\d{2})/);
  return match ? `${match[1]}:${match[2]}` : fallback;
}

function formatDuration(minutes: number | undefined) {
  if (!minutes || !Number.isFinite(minutes)) return "Timing varies";
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${mins.toString().padStart(2, "0")}m`;
}

function airlineName(code: string | undefined) {
  const names: Record<string, string> = {
    "6E": "IndiGo",
    "EK": "Emirates",
    "EY": "Etihad Airways",
    "G9": "Air Arabia",
    "QR": "Qatar Airways",
    "SV": "Saudia",
    "WY": "Oman Air"
  };
  return names[code ?? ""] ?? code ?? "Partner airline";
}

function toFlightOffer(item: TravelpayoutsPrice, index: number, input: FlightSearchInput): FlightOffer {
  const from = parseAirportCode(item.origin, parseAirportCode(input.origin));
  const to = parseAirportCode(item.destination, parseAirportCode(input.destination, "DXB"));
  const airlineCode = item.airline ?? "KT";
  const stopCount = Number(item.transfers ?? 0);

  return {
    id: `live-${from}-${to}-${index}-${item.flight_number ?? airlineCode}`,
    airline: airlineName(airlineCode),
    logo: airlineCode,
    flightNumber: `${airlineCode} ${item.flight_number ?? ""}`.trim(),
    from,
    to,
    fromLabel: getAirportLabel(from),
    toLabel: getAirportLabel(to),
    depart: formatTime(item.departure_at, "06:00"),
    arrive: formatTime(item.return_at, "Timing varies"),
    date: input.departureAt,
    duration: formatDuration(item.duration),
    stopCount,
    stops: stopCount === 0 ? "Non-stop" : `${stopCount} stop${stopCount > 1 ? "s" : ""}`,
    price: Number(item.price ?? 0),
    currency: "INR",
    badge: index === 0 ? "Best live fare" : stopCount === 0 ? "Direct option" : "Flexible",
    baggage: "Baggage rules from airline",
    cabin: input.tripClass === "F" ? "First Class" : input.tripClass === "C" ? "Business" : "Economy",
    bookingUrl: item.link ? `https://www.aviasales.com${item.link}` : undefined
  };
}

export async function searchTravelpayoutsFlights(input: FlightSearchInput): Promise<FlightSearchResponse> {
  const token = process.env.TRAVELPAYOUTS_TOKEN;
  const marker = process.env.TRAVELPAYOUTS_MARKER;

  if (!token || !marker) {
    return {
      mode: "demo",
      message: "Demo fares shown. Add TRAVELPAYOUTS_TOKEN and TRAVELPAYOUTS_MARKER to enable live flight search.",
      results: getDemoFlightOffers(input)
    };
  }

  const params = new URLSearchParams({
    origin: input.origin,
    destination: input.destination,
    departure_at: input.departureAt,
    token,
    marker,
    currency: "inr"
  });

  if (input.returnAt) params.set("return_at", input.returnAt);

  try {
    const response = await fetch(`https://api.travelpayouts.com/aviasales/v3/prices_for_dates?${params.toString()}`, {
      next: { revalidate: 60 }
    });

    if (!response.ok) {
      throw new Error(`Travelpayouts request failed with ${response.status}`);
    }

    const payload = (await response.json()) as { data?: TravelpayoutsPrice[] };
    const liveResults = (payload.data ?? [])
      .filter((item) => typeof item.price === "number" && item.price > 0)
      .slice(0, 12)
      .map((item, index) => toFlightOffer(item, index, input));

    if (liveResults.length === 0) {
      return {
        mode: "demo",
        message: "No live fares were returned for this route, so demo alternatives are shown.",
        results: getDemoFlightOffers(input)
      };
    }

    return {
      mode: "live",
      message: "Live fares loaded from Travelpayouts.",
      results: liveResults
    };
  } catch (error) {
    return {
      mode: "demo",
      message: error instanceof Error ? `${error.message}. Demo alternatives are shown.` : "Demo alternatives are shown.",
      results: getDemoFlightOffers(input)
    };
  }
}
