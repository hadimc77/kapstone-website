"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  BriefcaseBusiness,
  CalendarDays,
  Clock3,
  CreditCard,
  Filter,
  Loader2,
  Plane,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Users
} from "lucide-react";
import SmoothScroll from "./SmoothScroll";
import BookingModal from "./BookingModal";
import {
  airportOptions,
  formatINR,
  getAirportCity,
  getAirportLabel,
  getDemoFlightOffers,
  parseAirportCode,
  type FlightOffer,
  type FlightSearchInput
} from "@/lib/travelData";
import type { BookingDraft } from "@/lib/localTravel";

type SearchState = Required<Pick<FlightSearchInput, "origin" | "destination" | "departureAt" | "adults" | "tripClass">> & {
  returnAt: string;
};

type FlightSearchPayload = {
  mode: "live" | "demo";
  message: string;
  results: FlightOffer[];
};

const defaultSearch: SearchState = {
  origin: "COK",
  destination: "DXB",
  departureAt: "2026-06-15",
  returnAt: "2026-06-23",
  adults: 1,
  tripClass: "Y"
};

const tripClasses = [
  ["Y", "Economy"],
  ["C", "Business"],
  ["F", "First Class"]
] as const;

function readSearchParams() {
  if (typeof window === "undefined") return defaultSearch;

  const params = new URLSearchParams(window.location.search);
  const adults = Number(params.get("adults") ?? defaultSearch.adults);
  const tripClass = params.get("tripClass");

  return {
    origin: parseAirportCode(params.get("from") ?? params.get("origin") ?? defaultSearch.origin),
    destination: parseAirportCode(params.get("to") ?? params.get("destination") ?? defaultSearch.destination, "DXB"),
    departureAt: params.get("departureAt") || defaultSearch.departureAt,
    returnAt: params.get("returnAt") || defaultSearch.returnAt,
    adults: Number.isFinite(adults) ? Math.min(9, Math.max(1, Math.round(adults))) : defaultSearch.adults,
    tripClass: tripClass === "C" || tripClass === "F" ? tripClass : defaultSearch.tripClass
  } satisfies SearchState;
}

function readableDate(value: string) {
  const [year, month, day] = value.split("-");
  if (!year || !month || !day) return value;
  return `${day}/${month}/${year}`;
}

export default function FlightResultsExperience() {
  const [search, setSearch] = useState<SearchState>(defaultSearch);
  const [flights, setFlights] = useState<FlightOffer[]>(() => getDemoFlightOffers(defaultSearch));
  const [nonStopOnly, setNonStopOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState(45000);
  const [airline, setAirline] = useState("All airlines");
  const [sortBy, setSortBy] = useState<"price" | "departure" | "duration">("price");
  const [bookingDraft, setBookingDraft] = useState<BookingDraft | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState("Loading fares...");
  const [mode, setMode] = useState<"live" | "demo">("demo");

  async function loadFlights(nextSearch: SearchState, syncUrl = true) {
    setLoading(true);
    setStatusMessage("Searching available fares...");

    try {
      const response = await fetch("/api/flights/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextSearch)
      });

      if (!response.ok) {
        throw new Error("Flight search failed");
      }

      const payload = (await response.json()) as FlightSearchPayload;
      setFlights(payload.results.length ? payload.results : getDemoFlightOffers(nextSearch));
      setMode(payload.mode);
      setStatusMessage(payload.message);
    } catch (error) {
      setFlights(getDemoFlightOffers(nextSearch));
      setMode("demo");
      setStatusMessage(error instanceof Error ? `${error.message}. Demo fares are shown.` : "Demo fares are shown.");
    } finally {
      setLoading(false);
    }

    if (syncUrl && typeof window !== "undefined") {
      const params = new URLSearchParams({
        from: nextSearch.origin,
        to: nextSearch.destination,
        departureAt: nextSearch.departureAt,
        adults: String(nextSearch.adults),
        tripClass: nextSearch.tripClass
      });

      if (nextSearch.returnAt) {
        params.set("returnAt", nextSearch.returnAt);
      }

      window.history.replaceState(null, "", `/flights?${params.toString()}`);
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const initialSearch = readSearchParams();
      setSearch(initialSearch);
      void loadFlights(initialSearch, false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const airlineOptions = useMemo(() => ["All airlines", ...Array.from(new Set(flights.map((flight) => flight.airline)))], [flights]);

  const visibleFlights = useMemo(() => {
    const filtered = flights.filter((flight) => {
      const stopMatch = nonStopOnly ? flight.stopCount === 0 : true;
      const priceMatch = flight.price <= maxPrice;
      const airlineMatch = airline === "All airlines" || flight.airline === airline;
      return stopMatch && priceMatch && airlineMatch;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "departure") return a.depart.localeCompare(b.depart);
      if (sortBy === "duration") return a.duration.localeCompare(b.duration);
      return a.price - b.price;
    });
  }, [airline, flights, maxPrice, nonStopOnly, sortBy]);

  function updateSearch<K extends keyof SearchState>(field: K, value: SearchState[K]) {
    setSearch((current) => ({ ...current, [field]: value }));
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextSearch = {
      ...search,
      origin: parseAirportCode(search.origin),
      destination: parseAirportCode(search.destination, "DXB")
    };
    setSearch(nextSearch);
    void loadFlights(nextSearch);
  }

  const routeTitle = `${getAirportCity(search.origin)} to ${getAirportCity(search.destination)}`;
  const bestFare = visibleFlights[0]?.price ?? flights[0]?.price ?? 0;

  return (
    <main className="aurora noise min-h-screen px-4 pb-16 pt-6">
      <SmoothScroll />
      <div className="mx-auto max-w-7xl">
        <header className="glass sticky top-4 z-40 mb-6 flex items-center justify-between rounded-full px-4 py-3">
          <Link href="/" className="flex items-center gap-3 text-sm font-bold text-white">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-kapstone-navy">
              <ArrowLeft className="h-5 w-5" />
            </span>
            Back home
          </Link>
          <div className="hidden items-center gap-2 text-xs text-slate-300 sm:flex">
            <BadgeCheck className="h-4 w-4 text-kapstone-cyan" />
            {mode === "live" ? "Live fares active" : "Demo fares active"}
          </div>
        </header>

        <section className="relative mb-6 overflow-hidden rounded-[2rem] border border-white/10 bg-[url('https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1600&q=80')] bg-cover bg-center p-5 sm:p-8">
          <div className="absolute inset-0 bg-gradient-to-r from-kapstone-navy via-kapstone-navy/80 to-kapstone-navy/20" />
          <div className="relative max-w-4xl">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.28em] text-kapstone-cyan">Flight Results</p>
            <h1 className="font-display text-4xl font-black capitalize text-white sm:text-6xl">{routeTitle}</h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-200">
              Compare timings, stops, fares, baggage notes, and cabin class before moving into checkout.
            </p>
            <div className="mt-5 flex flex-wrap gap-3 text-sm">
              <span className="rounded-full bg-white/10 px-4 py-2 font-bold">{getAirportLabel(search.origin)}</span>
              <span className="rounded-full bg-white/10 px-4 py-2 font-bold">{getAirportLabel(search.destination)}</span>
              <span className="rounded-full bg-white/10 px-4 py-2 font-bold">{readableDate(search.departureAt)}</span>
              <span className="rounded-full bg-kapstone-orange/20 px-4 py-2 font-black text-orange-100">
                Best visible fare {formatINR(bestFare)}
              </span>
            </div>
          </div>
        </section>

        <form onSubmit={submitSearch} className="glass mb-6 grid gap-3 rounded-[2rem] p-4 md:grid-cols-2 xl:grid-cols-[1fr_1fr_0.9fr_0.9fr_0.75fr_0.8fr_auto]">
          <label className="rounded-3xl border border-white/10 bg-white/[0.07] p-4">
            <span className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-100/70">
              <Plane className="h-4 w-4 text-kapstone-cyan" /> From
            </span>
            <select
              value={getAirportLabel(search.origin)}
              onChange={(event) => updateSearch("origin", parseAirportCode(event.target.value))}
              className="w-full bg-transparent text-sm text-white outline-none"
            >
              {airportOptions.map((option) => (
                <option key={option} className="bg-kapstone-navy">
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="rounded-3xl border border-white/10 bg-white/[0.07] p-4">
            <span className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-100/70">
              <Plane className="h-4 w-4 text-kapstone-cyan" /> To
            </span>
            <select
              value={getAirportLabel(search.destination)}
              onChange={(event) => updateSearch("destination", parseAirportCode(event.target.value, "DXB"))}
              className="w-full bg-transparent text-sm text-white outline-none"
            >
              {airportOptions.map((option) => (
                <option key={option} className="bg-kapstone-navy">
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="rounded-3xl border border-white/10 bg-white/[0.07] p-4">
            <span className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-100/70">
              <CalendarDays className="h-4 w-4 text-kapstone-cyan" /> Departure
            </span>
            <input
              type="date"
              value={search.departureAt}
              onChange={(event) => updateSearch("departureAt", event.target.value)}
              className="w-full bg-transparent text-sm text-white outline-none"
            />
          </label>

          <label className="rounded-3xl border border-white/10 bg-white/[0.07] p-4">
            <span className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-100/70">
              <CalendarDays className="h-4 w-4 text-kapstone-cyan" /> Return
            </span>
            <input
              type="date"
              value={search.returnAt}
              onChange={(event) => updateSearch("returnAt", event.target.value)}
              className="w-full bg-transparent text-sm text-white outline-none"
            />
          </label>

          <label className="rounded-3xl border border-white/10 bg-white/[0.07] p-4">
            <span className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-100/70">
              <Users className="h-4 w-4 text-kapstone-cyan" /> Adults
            </span>
            <input
              type="number"
              min={1}
              max={9}
              value={search.adults}
              onChange={(event) => updateSearch("adults", Number(event.target.value))}
              className="w-full bg-transparent text-sm text-white outline-none"
            />
          </label>

          <label className="rounded-3xl border border-white/10 bg-white/[0.07] p-4">
            <span className="mb-2 block text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-100/70">Class</span>
            <select
              value={search.tripClass}
              onChange={(event) => updateSearch("tripClass", event.target.value as SearchState["tripClass"])}
              className="w-full bg-transparent text-sm text-white outline-none"
            >
              {tripClasses.map(([value, label]) => (
                <option key={value} value={value} className="bg-kapstone-navy">
                  {label}
                </option>
              ))}
            </select>
          </label>

          <button className="inline-flex min-h-[76px] items-center justify-center gap-2 rounded-3xl bg-white px-6 text-sm font-black text-kapstone-navy transition hover:bg-cyan-100">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            Search
          </button>
        </form>

        <div className="mb-6 rounded-2xl border border-kapstone-cyan/20 bg-kapstone-cyan/10 px-4 py-3 text-sm text-cyan-50">
          {statusMessage}
        </div>

        <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
          <aside className="glass h-max rounded-[2rem] p-5">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">Filters</h2>
              <SlidersHorizontal className="h-5 w-5 text-kapstone-cyan" />
            </div>
            <div className="space-y-4">
              <label className="block rounded-3xl border border-white/10 bg-white/[0.06] p-4">
                <span className="mb-3 block text-sm font-bold">Maximum Price: {formatINR(maxPrice)}</span>
                <input
                  type="range"
                  min="12000"
                  max="120000"
                  step="1000"
                  value={maxPrice}
                  onChange={(event) => setMaxPrice(Number(event.target.value))}
                  className="w-full"
                />
              </label>
              <label className="block rounded-3xl border border-white/10 bg-white/[0.06] p-4">
                <span className="mb-3 block text-sm font-bold">Airline</span>
                <select
                  value={airline}
                  onChange={(event) => setAirline(event.target.value)}
                  className="w-full bg-transparent text-sm outline-none"
                >
                  {airlineOptions.map((option) => (
                    <option key={option} className="bg-kapstone-navy">
                      {option}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block rounded-3xl border border-white/10 bg-white/[0.06] p-4">
                <span className="mb-3 block text-sm font-bold">Sort by</span>
                <select
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value as typeof sortBy)}
                  className="w-full bg-transparent text-sm outline-none"
                >
                  <option value="price" className="bg-kapstone-navy">Lowest price</option>
                  <option value="departure" className="bg-kapstone-navy">Departure time</option>
                  <option value="duration" className="bg-kapstone-navy">Shortest duration</option>
                </select>
              </label>
              <label className="flex items-center gap-3 rounded-3xl border border-white/10 bg-white/[0.06] p-4 text-sm font-bold">
                <input type="checkbox" checked={nonStopOnly} onChange={(event) => setNonStopOnly(event.target.checked)} />
                Non-stop only
              </label>
            </div>
            <button
              type="button"
              onClick={() => {
                setMaxPrice(120000);
                setAirline("All airlines");
                setNonStopOnly(false);
                setSortBy("price");
              }}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-kapstone-royal px-5 py-3 text-sm font-black"
            >
              <Filter className="h-4 w-4" /> Reset Filters
            </button>
          </aside>

          <section className="space-y-4">
            {loading && (
              <div className="glass flex items-center justify-center gap-3 rounded-[2rem] p-8 text-sm text-slate-200">
                <Loader2 className="h-5 w-5 animate-spin text-kapstone-cyan" />
                Searching fares and availability
              </div>
            )}

            {!loading &&
              visibleFlights.map((flight, index) => (
                <motion.article
                  key={flight.id}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.06 }}
                  className="glass overflow-hidden rounded-[2rem] p-5"
                >
                  <div className="grid gap-5 xl:grid-cols-[1fr_1.1fr_auto] xl:items-center">
                    <div className="flex items-center gap-4">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-lg font-black text-kapstone-navy">
                        {flight.logo}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-xl font-bold">{flight.airline}</h3>
                          <span className="rounded-full bg-kapstone-orange/15 px-3 py-1 text-xs font-bold text-orange-200">
                            {flight.badge}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-slate-400">
                          {flight.cabin} &bull; {flight.baggage} &bull; {flight.flightNumber}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                      <div>
                        <p className="font-display text-3xl font-black">{flight.depart}</p>
                        <p className="text-xs font-bold text-slate-400">{flight.from}</p>
                      </div>
                      <div className="text-center">
                        <div className="mb-2 flex items-center justify-center gap-2 text-xs text-slate-400">
                          <Clock3 className="h-4 w-4" /> {flight.duration}
                        </div>
                        <div className="relative h-px w-28 bg-white/20">
                          <Plane className="absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rotate-90 text-kapstone-cyan" />
                        </div>
                        <p className="mt-2 text-xs text-kapstone-cyan">{flight.stops}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-display text-3xl font-black">{flight.arrive}</p>
                        <p className="text-xs font-bold text-slate-400">{flight.to}</p>
                      </div>
                    </div>

                    <div className="rounded-3xl bg-white/[0.07] p-4 xl:min-w-56">
                      <p className="text-xs text-slate-400">Total fare</p>
                      <p className="mt-1 font-display text-3xl font-black text-kapstone-orange">{formatINR(flight.price)}</p>
                      <button
                        onClick={() =>
                          setBookingDraft({
                            service: "Flight",
                            title: `${flight.airline} ${flight.from} to ${flight.to}`,
                            route: `${flight.from} ${flight.depart} - ${flight.to} ${flight.arrive}`,
                            date: readableDate(flight.date),
                            amount: flight.price,
                            details: `${flight.duration}, ${flight.stops}, ${flight.cabin}, ${flight.baggage}`
                          })
                        }
                        className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-black text-kapstone-navy"
                      >
                        <CreditCard className="h-4 w-4" /> Book Now
                      </button>
                    </div>
                  </div>

                  <details className="mt-4 rounded-3xl border border-white/10 bg-white/[0.045] p-4">
                    <summary className="cursor-pointer text-sm font-bold text-slate-100">Flight details</summary>
                    <div className="mt-4 grid gap-3 text-sm text-slate-300 md:grid-cols-3">
                      <p className="flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4 text-kapstone-cyan" /> Fare lock and assisted booking ready
                      </p>
                      <p className="flex items-center gap-2">
                        <BriefcaseBusiness className="h-4 w-4 text-kapstone-cyan" /> {flight.baggage} mapped
                      </p>
                      <p className="flex items-center gap-2">
                        <Star className="h-4 w-4 text-kapstone-cyan" /> Invoice and ticket record after payment
                      </p>
                    </div>
                  </details>
                </motion.article>
              ))}

            {!loading && visibleFlights.length === 0 && (
              <div className="glass rounded-[2rem] p-8 text-center">
                <p className="font-display text-2xl font-black">No flights match your filters.</p>
                <p className="mt-2 text-sm text-slate-300">Increase the price range, reset airline filters, or include one-stop options.</p>
              </div>
            )}
          </section>
        </div>
      </div>
      <BookingModal draft={bookingDraft} onClose={() => setBookingDraft(null)} />
    </main>
  );
}
