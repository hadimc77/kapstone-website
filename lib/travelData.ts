export type Airport = {
  code: string;
  city: string;
  name: string;
};

export type FlightOffer = {
  id: string;
  airline: string;
  logo: string;
  flightNumber: string;
  from: string;
  to: string;
  fromLabel: string;
  toLabel: string;
  depart: string;
  arrive: string;
  date: string;
  duration: string;
  stopCount: number;
  stops: string;
  price: number;
  currency: "INR";
  badge: string;
  baggage: string;
  cabin: string;
  bookingUrl?: string;
};

export type FlightSearchInput = {
  origin: string;
  destination: string;
  departureAt: string;
  returnAt?: string;
  adults?: number;
  tripClass?: "Y" | "C" | "F";
};

export const airports: Airport[] = [
  { code: "DXB", city: "Dubai", name: "Dubai International" },
  { code: "AUH", city: "Abu Dhabi", name: "Zayed International" },
  { code: "SHJ", city: "Sharjah", name: "Sharjah International" },
  { code: "COK", city: "Kochi", name: "Cochin International" },
  { code: "CCJ", city: "Calicut", name: "Calicut International" },
  { code: "JED", city: "Jeddah", name: "King Abdulaziz International" },
  { code: "IST", city: "Istanbul", name: "Istanbul Airport" },
  { code: "MLE", city: "Maldives", name: "Velana International" },
  { code: "KUL", city: "Kuala Lumpur", name: "Kuala Lumpur International" },
  { code: "SIN", city: "Singapore", name: "Changi Airport" },
  { code: "DOH", city: "Doha", name: "Hamad International" },
  { code: "BKK", city: "Bangkok", name: "Suvarnabhumi Airport" }
];

export const airportOptions = airports.map(formatAirportOption);

export function formatAirportOption(airport: Airport) {
  return `${airport.code} - ${airport.city}`;
}

export function parseAirportCode(value: string | null | undefined, fallback = "COK") {
  if (!value) return fallback;
  const exact = airports.find(
    (airport) =>
      airport.code.toLowerCase() === value.toLowerCase() ||
      formatAirportOption(airport).toLowerCase() === value.toLowerCase() ||
      airport.city.toLowerCase() === value.toLowerCase()
  );

  if (exact) return exact.code;

  const match = value.match(/[A-Za-z]{3}/);
  return match ? match[0].toUpperCase() : fallback;
}

export function getAirportLabel(code: string) {
  const airport = airports.find((item) => item.code === code);
  return airport ? formatAirportOption(airport) : code;
}

export function getAirportCity(code: string) {
  return airports.find((item) => item.code === code)?.city ?? code;
}

export function formatINR(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function todayPlus(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function clampPassengerCount(value: number | undefined) {
  if (!value || !Number.isFinite(value)) return 1;
  return Math.min(9, Math.max(1, Math.round(value)));
}

function routeSeed(origin: string, destination: string) {
  return [...`${origin}${destination}`].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
}

export function getDemoFlightOffers(input: FlightSearchInput): FlightOffer[] {
  const origin = parseAirportCode(input.origin);
  const destination = parseAirportCode(input.destination, "DXB");
  const passengers = clampPassengerCount(input.adults);
  const multiplier = input.tripClass === "F" ? 3.6 : input.tripClass === "C" ? 2.1 : 1;
  const seed = routeSeed(origin, destination);
  const base = 12800 + (seed % 7) * 950 + passengers * 850;
  const date = input.departureAt || todayPlus(20);

  const templates = [
    {
      airline: "Emirates",
      logo: "EK",
      flightNumber: "EK 531",
      depart: "04:30",
      arrive: "07:10",
      duration: "4h 10m",
      stopCount: 0,
      badge: "Best value",
      baggage: "30kg baggage"
    },
    {
      airline: "Etihad Airways",
      logo: "EY",
      flightNumber: "EY 281",
      depart: "09:20",
      arrive: "12:15",
      duration: "4h 25m",
      stopCount: 0,
      badge: "Premium",
      baggage: "30kg baggage"
    },
    {
      airline: "Qatar Airways",
      logo: "QR",
      flightNumber: "QR 517",
      depart: "16:45",
      arrive: "23:35",
      duration: "8h 20m",
      stopCount: 1,
      badge: "Flexible",
      baggage: "25kg baggage"
    },
    {
      airline: "Air Arabia",
      logo: "G9",
      flightNumber: "G9 426",
      depart: "21:15",
      arrive: "23:55",
      duration: "4h 10m",
      stopCount: 0,
      badge: "Lowest fare",
      baggage: "20kg baggage"
    },
    {
      airline: "IndiGo",
      logo: "6E",
      flightNumber: "6E 1475",
      depart: "13:05",
      arrive: "19:30",
      duration: "6h 55m",
      stopCount: 1,
      badge: "Popular",
      baggage: "25kg baggage"
    }
  ];

  return templates.map((flight, index) => {
    const price = Math.round((base + index * 1850 + flight.stopCount * 1200) * multiplier);
    return {
      ...flight,
      id: `demo-${origin}-${destination}-${index}`,
      from: origin,
      to: destination,
      fromLabel: getAirportLabel(origin),
      toLabel: getAirportLabel(destination),
      date,
      stops: flight.stopCount === 0 ? "Non-stop" : `${flight.stopCount} stop ${flight.airline === "Qatar Airways" ? "DOH" : "BOM"}`,
      price,
      currency: "INR",
      cabin: input.tripClass === "F" ? "First Class" : input.tripClass === "C" ? "Business" : "Economy Saver"
    };
  });
}
