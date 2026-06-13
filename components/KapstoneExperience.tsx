"use client";

import Link from "next/link";
import type React from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bell,
  CalendarDays,
  Camera,
  Check,
  CircleDollarSign,
  Clock3,
  CreditCard,
  Download,
  Earth,
  Hotel,
  Landmark,
  Mail,
  Map,
  Menu,
  MessageCircle,
  Plane,
  Play,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Ticket,
  User,
  Users,
  WalletCards,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import SmoothScroll from "./SmoothScroll";
import BookingModal from "./BookingModal";
import AuthModal from "./AuthModal";
import {
  getLocalUser,
  newId,
  parsePrice,
  saveInquiry,
  type BookingDraft,
  type LocalUser
} from "@/lib/localTravel";
import { airportOptions, getAirportLabel, parseAirportCode } from "@/lib/travelData";

const navItems = ["Home", "Flights", "Visa", "Packages", "Hotels", "Contact"];

const airports = airportOptions;

const packages = [
  {
    place: "Dubai",
    duration: "5D / 4N",
    price: "₹48,900",
    image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=900&q=80",
    services: ["Flights", "Hotel", "Desert Safari", "Visa"]
  },
  {
    place: "Turkey",
    duration: "7D / 6N",
    price: "₹89,500",
    image: "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=900&q=80",
    services: ["Cappadocia", "Transfers", "Guided Tours"]
  },
  {
    place: "Maldives",
    duration: "4D / 3N",
    price: "₹72,000",
    image: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=900&q=80",
    services: ["Resort", "Speedboat", "Breakfast"]
  },
  {
    place: "Thailand",
    duration: "6D / 5N",
    price: "₹54,700",
    image: "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=900&q=80",
    services: ["Islands", "Hotels", "Transfers"]
  },
  {
    place: "Malaysia",
    duration: "5D / 4N",
    price: "₹46,800",
    image: "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=900&q=80",
    services: ["City Tour", "Genting", "Hotels"]
  },
  {
    place: "Saudi Arabia",
    duration: "10D / 9N",
    price: "₹98,500",
    image: "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=900&q=80",
    services: ["Umrah", "Hotels", "Ziyarat", "Visa"]
  }
];

const visas = [
  ["UAE", "3-5 working days", "Passport, photo, return ticket"],
  ["Saudi Arabia", "5-7 working days", "Passport, photo, vaccination proof"],
  ["Turkey", "2-4 working days", "Passport, bank statement, itinerary"],
  ["Malaysia", "4-6 working days", "Passport, photo, hotel booking"],
  ["Thailand", "5-8 working days", "Passport, photos, travel proof"],
  ["Schengen", "15-25 working days", "Passport, insurance, financial proof"]
];

const hotels = [
  {
    name: "Atlantis The Palm",
    city: "Dubai",
    rating: 4.9,
    price: "₹28,500",
    image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80"
  },
  {
    name: "Blue Lagoon Retreat",
    city: "Maldives",
    rating: 4.8,
    price: "₹34,900",
    image: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=900&q=80"
  },
  {
    name: "Sultan Palace Stay",
    city: "Istanbul",
    rating: 4.7,
    price: "₹13,400",
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80"
  }
];

const testimonials = [
  ["A premium experience from inquiry to boarding. The Dubai package was perfectly planned.", "Aisha P.", "Dubai"],
  ["Kapstone handled our Umrah documents and hotels with calm, fast updates.", "Niyas K.", "Makkah"],
  ["Flight options, visa support, and hotel choices were all clear. Very professional.", "Sameera T.", "Kochi"],
  ["Our Maldives honeymoon felt custom-built. The service had that luxury touch.", "Farhan M.", "Maldives"]
];

const stats = [
  ["12K+", "Happy Travelers"],
  ["48+", "Countries Covered"],
  ["32K+", "Flights Booked"],
  ["24/7", "Support Availability"]
];

const features = [
  ["Trusted Support", "Human travel experts for documents, changes, and guidance.", ShieldCheck],
  ["Affordable Travel", "Smart fare discovery with bundled package savings.", CircleDollarSign],
  ["Fast Assistance", "Visa and booking updates through phone, email, and WhatsApp.", Clock3],
  ["Personalized Planning", "Custom itineraries for families, business, groups, and Umrah.", Sparkles]
];

function useMouseGlow() {
  useEffect(() => {
    const update = (event: MouseEvent) => {
      document.documentElement.style.setProperty("--mx", `${event.clientX}px`);
      document.documentElement.style.setProperty("--my", `${event.clientY}px`);
    };
    window.addEventListener("mousemove", update);
    return () => window.removeEventListener("mousemove", update);
  }, []);
}

function SectionHeader({
  eyebrow,
  title,
  copy
}: {
  eyebrow: string;
  title: string;
  copy: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7 }}
      className="mx-auto mb-10 max-w-3xl text-center"
    >
      <p className="mb-3 text-xs font-bold uppercase tracking-[0.3em] text-kapstone-cyan">{eyebrow}</p>
      <h2 className="font-display text-3xl font-semibold text-white sm:text-5xl">{title}</h2>
      <p className="mt-4 text-sm leading-7 text-slate-300 sm:text-base">{copy}</p>
    </motion.div>
  );
}

function Navbar({
  onAuthOpen,
  user
}: {
  onAuthOpen: () => void;
  user: LocalUser | null;
}) {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed left-0 right-0 top-0 z-50 px-4 py-4">
      <nav className="glass mx-auto flex max-w-7xl items-center justify-between rounded-full px-4 py-3">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-kapstone-navy">
            <Plane className="h-5 w-5" />
          </span>
          <span className="leading-tight">
            <span className="block font-display text-sm font-bold text-white sm:text-base">Kapstone</span>
            <span className="block text-[10px] uppercase tracking-[0.24em] text-cyan-100/70">Tours & Travels</span>
          </span>
        </Link>
        <div className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <a
              key={item}
              href={item === "Flights" ? "/flights" : `/#${item.toLowerCase()}`}
              className="rounded-full px-4 py-2 text-sm text-slate-200 transition hover:bg-white/10 hover:text-white"
            >
              {item}
            </a>
          ))}
        </div>
        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <Link href="/dashboard" className="rounded-full px-4 py-2 text-sm text-white/80 hover:text-white">
              {user.name}
            </Link>
          ) : (
            <button onClick={onAuthOpen} className="rounded-full px-4 py-2 text-sm text-white/80 hover:text-white">
              Login
            </button>
          )}
          {user ? (
            <Link
              href="/dashboard"
              className="rounded-full bg-white px-5 py-2 text-sm font-bold text-kapstone-navy transition hover:bg-cyan-100"
            >
              Dashboard
            </Link>
          ) : (
            <button
              onClick={onAuthOpen}
              className="rounded-full bg-white px-5 py-2 text-sm font-bold text-kapstone-navy transition hover:bg-cyan-100"
            >
              Register
            </button>
          )}
        </div>
        <button
          aria-label="Open menu"
          onClick={() => setOpen((value) => !value)}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white lg:hidden"
        >
          {open ? <X /> : <Menu />}
        </button>
      </nav>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass mx-4 mt-3 rounded-3xl p-4 lg:hidden"
        >
          {navItems.map((item) => (
            <a
              key={item}
              href={item === "Flights" ? "/flights" : `/#${item.toLowerCase()}`}
              onClick={() => setOpen(false)}
              className="block rounded-2xl px-4 py-3 text-sm text-slate-100 hover:bg-white/10"
            >
              {item}
            </a>
          ))}
          <div className="mt-3 grid grid-cols-2 gap-3">
            <button onClick={onAuthOpen} className="rounded-2xl bg-white/10 px-4 py-3 text-center text-sm text-white">
              Login
            </button>
            <button onClick={onAuthOpen} className="rounded-2xl bg-white px-4 py-3 text-center text-sm font-bold text-kapstone-navy">
              Register
            </button>
          </div>
        </motion.div>
      )}
    </header>
  );
}

function Hero() {
  const [from, setFrom] = useState(getAirportLabel("COK"));
  const [to, setTo] = useState(getAirportLabel("DXB"));
  const [departureAt, setDepartureAt] = useState("2026-06-15");
  const [passengers, setPassengers] = useState("1 adult, Economy");
  const heroFlightHref = useMemo(() => {
    const adults = passengers.startsWith("2") ? "2" : passengers.toLowerCase().includes("family") ? "4" : "1";
    const params = new URLSearchParams({
      from: parseAirportCode(from),
      to: parseAirportCode(to, "DXB"),
      departureAt,
      adults,
      tripClass: "Y"
    });
    return `/flights?${params.toString()}`;
  }, [departureAt, from, passengers, to]);

  return (
    <section id="home" className="relative overflow-hidden px-4 pb-12 pt-28 sm:pb-20">
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1800&q=85')] bg-cover bg-center opacity-30" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#081120] via-[#081120]/92 to-[#081120]/62" />
      <div className="relative z-10 mx-auto grid min-h-[calc(100vh-8rem)] max-w-7xl gap-8 py-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
        <div>
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/10 px-4 py-2 text-xs font-semibold text-cyan-100 backdrop-blur">
            <ShieldCheck className="h-4 w-4 text-kapstone-cyan" />
            Flights, visas, hotels, tours and Umrah support
          </div>
          <h1 className="font-display text-4xl font-bold leading-tight text-white sm:text-6xl lg:text-7xl">
            Kapstone Tours & Travels
          </h1>
          <p className="mt-4 max-w-2xl font-display text-2xl font-semibold text-kapstone-cyan sm:text-3xl">
            Your Gateway to the World
          </p>
          <p className="mt-5 max-w-2xl text-base leading-8 text-slate-200">
            Plan and request flights, tour packages, visa assistance, hotel stays, and Umrah
            travel from one clear booking desk.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <a
              href="#flights"
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-kapstone-royal px-6 py-4 text-sm font-bold text-white shadow-royal transition hover:bg-blue-500"
            >
              Search Flights <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </a>
            <a
              href="#packages"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/18 bg-white/10 px-6 py-4 text-sm font-bold text-white backdrop-blur transition hover:bg-white/15"
            >
              Explore Packages <Map className="h-4 w-4" />
            </a>
          </div>
          <div className="mt-8 grid grid-cols-3 gap-3 max-w-xl">
            {["12K+ travelers", "48 countries", "24/7 support"].map((label) => (
              <div key={label} className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 text-center text-xs font-bold text-slate-100">
                {label}
              </div>
            ))}
          </div>
        </div>

        <div className="glass rounded-[1.75rem] p-4 sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-kapstone-cyan">Start a booking</p>
              <h2 className="mt-2 font-display text-2xl font-bold text-white">Where are you flying?</h2>
            </div>
            <span className="hidden rounded-full bg-white/10 px-4 py-2 text-xs font-bold text-cyan-100 sm:inline-flex">
              Assisted booking
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <InputShell icon={<Plane />} label="From">
              <input
                className="w-full bg-transparent text-sm text-white outline-none"
                value={from}
                onChange={(event) => setFrom(event.target.value)}
                list="hero-airports"
              />
            </InputShell>
            <InputShell icon={<Plane />} label="To">
              <input
                className="w-full bg-transparent text-sm text-white outline-none"
                value={to}
                onChange={(event) => setTo(event.target.value)}
                list="hero-airports"
              />
            </InputShell>
            <datalist id="hero-airports">
              {airports.map((airport) => (
                <option key={airport} value={airport} />
              ))}
            </datalist>
            <InputShell icon={<CalendarDays />} label="Departure">
              <input
                type="date"
                className="w-full bg-transparent text-sm text-white outline-none"
                value={departureAt}
                onChange={(event) => setDepartureAt(event.target.value)}
              />
            </InputShell>
            <InputShell icon={<Users />} label="Travelers">
              <select
                value={passengers}
                onChange={(event) => setPassengers(event.target.value)}
                className="w-full bg-transparent text-sm text-white outline-none"
              >
                <option className="bg-kapstone-navy">1 adult, Economy</option>
                <option className="bg-kapstone-navy">2 adults, Economy</option>
                <option className="bg-kapstone-navy">Family trip</option>
              </select>
            </InputShell>
          </div>
          <Link
            href={heroFlightHref}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-5 py-4 text-sm font-black text-kapstone-navy transition hover:bg-cyan-100"
          >
            View Flight Options <Search className="h-4 w-4" />
          </Link>
          <div className="mt-5 grid grid-cols-3 gap-3 text-center text-xs text-slate-300">
            {["Visa help", "Hotel deals", "Umrah packages"].map((item) => (
              <div key={item} className="rounded-2xl bg-white/[0.06] px-3 py-3">{item}</div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function BookingWidget() {
  const [trip, setTrip] = useState("round");
  const [passengers, setPassengers] = useState(1);
  const [from, setFrom] = useState(getAirportLabel("COK"));
  const [to, setTo] = useState(getAirportLabel("DXB"));
  const [departureAt, setDepartureAt] = useState("2026-06-15");
  const [returnAt, setReturnAt] = useState("2026-06-23");
  const [travelClass, setTravelClass] = useState<"Y" | "C" | "F">("Y");
  const flightParams = new URLSearchParams({
    from: parseAirportCode(from),
    to: parseAirportCode(to, "DXB"),
    departureAt,
    adults: String(passengers),
    tripClass: travelClass
  });

  if (trip === "round" && returnAt) {
    flightParams.set("returnAt", returnAt);
  }

  return (
    <section id="flights" className="relative px-4 py-20">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          eyebrow="Flight Booking"
          title="Search-ready booking console"
          copy="A polished flight interface with tabs, airport autocomplete, passenger controls, class selection, and a Travelpayouts-ready API layer."
        />
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass rounded-[2rem] p-4 sm:p-6"
        >
          <div className="mb-5 flex w-full rounded-full bg-white/8 p-1 sm:w-max">
            {[
              ["one", "One-way"],
              ["round", "Round-trip"]
            ].map(([value, label]) => (
              <button
                key={value}
                onClick={() => setTrip(value)}
                className={`flex-1 rounded-full px-5 py-3 text-sm font-bold transition sm:flex-none ${
                  trip === value ? "bg-white text-kapstone-navy" : "text-slate-300 hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="grid gap-3 lg:grid-cols-[1fr_1fr_0.85fr_0.85fr_0.85fr]">
            <FlightField label="From" value={from} onChange={setFrom} />
            <FlightField label="To" value={to} onChange={setTo} />
            <InputShell icon={<CalendarDays />} label="Departure">
              <input
                type="date"
                className="w-full bg-transparent text-sm text-white outline-none"
                value={departureAt}
                onChange={(event) => setDepartureAt(event.target.value)}
              />
            </InputShell>
            <InputShell icon={<CalendarDays />} label="Return">
              <input
                disabled={trip === "one"}
                type="date"
                className="w-full bg-transparent text-sm text-white outline-none disabled:text-slate-500"
                value={returnAt}
                onChange={(event) => setReturnAt(event.target.value)}
              />
            </InputShell>
            <InputShell icon={<Users />} label="Passengers">
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setPassengers(Math.max(1, passengers - 1))}
                  className="h-8 w-8 rounded-full bg-white/10 text-lg"
                >
                  -
                </button>
                <span className="text-sm font-bold">{passengers}</span>
                <button onClick={() => setPassengers(passengers + 1)} className="h-8 w-8 rounded-full bg-white/10 text-lg">
                  +
                </button>
              </div>
            </InputShell>
          </div>
          <div className="mt-3 grid gap-3 md:grid-cols-[1fr_auto]">
            <InputShell icon={<Ticket />} label="Travel class">
              <select
                value={travelClass}
                onChange={(event) => setTravelClass(event.target.value as typeof travelClass)}
                className="w-full bg-transparent text-sm text-white outline-none"
              >
                <option value="Y" className="bg-kapstone-navy">Economy</option>
                <option value="C" className="bg-kapstone-navy">Business</option>
                <option value="F" className="bg-kapstone-navy">First Class</option>
              </select>
            </InputShell>
            <Link
              href={`/flights?${flightParams.toString()}`}
              className="group inline-flex min-h-[72px] items-center justify-center gap-3 rounded-3xl bg-kapstone-royal px-8 text-sm font-black text-white shadow-royal transition hover:bg-blue-500"
            >
              <Search className="h-5 w-5" />
              Search Flights
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function FlightField({
  label,
  value,
  onChange
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [query, setQuery] = useState(value);
  const matches = useMemo(
    () => airports.filter((airport) => airport.toLowerCase().includes(query.toLowerCase())).slice(0, 4),
    [query]
  );

  return (
    <InputShell icon={<Plane />} label={label}>
      <input
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          onChange(event.target.value);
        }}
        onBlur={() => matches[0] && onChange(matches[0])}
        className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
      />
      {query !== value && matches.length > 0 && (
        <div className="absolute left-3 right-3 top-[74px] z-20 overflow-hidden rounded-2xl border border-white/10 bg-[#0b1628] shadow-2xl">
          {matches.map((match) => (
            <button
              key={match}
              onMouseDown={() => {
                setQuery(match);
                onChange(match);
              }}
              className="block w-full px-4 py-3 text-left text-xs text-slate-200 hover:bg-white/10"
            >
              {match}
            </button>
          ))}
        </div>
      )}
    </InputShell>
  );
}

function InputShell({
  icon,
  label,
  children
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="relative block rounded-3xl border border-white/10 bg-white/[0.07] p-4">
      <span className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-100/70">
        <span className="text-kapstone-cyan [&_svg]:h-4 [&_svg]:w-4">{icon}</span>
        {label}
      </span>
      {children}
    </label>
  );
}

function Packages({ onBook }: { onBook: (draft: BookingDraft) => void }) {
  return (
    <section id="packages" className="px-4 py-20">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          eyebrow="Tour Packages"
          title="Boarding-pass journeys"
          copy="Curated international, domestic, and Umrah package cards with cinematic imagery and booking CTAs."
        />
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {packages.map((pkg, index) => (
            <motion.article
              key={pkg.place}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.07 }}
              whileHover={{ y: -8, rotateX: 2, rotateY: -2 }}
              className="boarding-pass group overflow-hidden rounded-[1.75rem] border border-white/12 bg-white/[0.08] shadow-glow"
            >
              <div className="relative h-56 overflow-hidden">
                <div
                  className="absolute inset-0 bg-cover bg-center transition duration-700 group-hover:scale-110"
                  style={{ backgroundImage: `url(${pkg.image})` }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-kapstone-navy via-transparent to-transparent" />
                <div className="absolute left-5 top-5 rounded-full bg-white/90 px-4 py-2 text-xs font-black text-kapstone-navy">
                  {pkg.duration}
                </div>
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.28em] text-kapstone-cyan">Destination</p>
                    <h3 className="mt-1 font-display text-3xl font-bold">{pkg.place}</h3>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-400">from</p>
                    <p className="text-lg font-black text-kapstone-orange">{pkg.price}</p>
                  </div>
                </div>
                <div className="my-5 border-t border-dashed border-white/20" />
                <div className="flex flex-wrap gap-2">
                  {pkg.services.map((service) => (
                    <span key={service} className="rounded-full bg-white/10 px-3 py-1 text-xs text-slate-200">
                      {service}
                    </span>
                  ))}
                </div>
                <button
                  onClick={() =>
                    onBook({
                      service: "Package",
                      title: `${pkg.place} ${pkg.duration}`,
                      amount: parsePrice(pkg.price),
                      details: pkg.services.join(", ")
                    })
                  }
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-black text-kapstone-navy transition hover:bg-cyan-100"
                >
                  Book Package <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

function VisaSection({ onBook }: { onBook: (draft: BookingDraft) => void }) {
  return (
    <section id="visa" className="px-4 py-20">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          eyebrow="Visa Assistance"
          title="Fast document guidance"
          copy="Country-wise visa cards with processing times, requirement summaries, and instant inquiry actions."
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visas.map(([country, time, docs], index) => (
            <motion.div
              key={country}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
              className="glass rounded-3xl p-5 transition hover:-translate-y-1 hover:border-cyan-200/30"
            >
              <div className="mb-5 flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-kapstone-royal/25 text-kapstone-cyan">
                  <Landmark />
                </div>
                <span className="rounded-full bg-kapstone-orange/15 px-3 py-1 text-xs font-bold text-orange-200">{time}</span>
              </div>
              <h3 className="font-display text-2xl font-bold">{country}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-300">{docs}</p>
              <button
                onClick={() =>
                  onBook({
                    service: "Visa",
                    title: `${country} Visa Assistance`,
                    amount: country === "Schengen" ? 8500 : 3500,
                    details: `${time}. Required documents: ${docs}`
                  })
                }
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-3 text-sm font-bold text-white hover:bg-white/15"
              >
                Apply Now <ArrowRight className="h-4 w-4" />
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HotelsSection({ onBook }: { onBook: (draft: BookingDraft) => void }) {
  const [destination, setDestination] = useState("Dubai");
  const [checkIn, setCheckIn] = useState("2026-06-15");
  const [guests, setGuests] = useState("2 adults");
  const [searched, setSearched] = useState(false);
  const visibleHotels = useMemo(() => {
    const query = destination.trim().toLowerCase();
    if (!query || !searched) return hotels;
    return hotels.filter((hotel) => `${hotel.name} ${hotel.city}`.toLowerCase().includes(query));
  }, [destination, searched]);

  return (
    <section id="hotels" className="px-4 py-20">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          eyebrow="Hotel Reservation"
          title="Stay discovery with luxury clarity"
          copy="Search hotels, compare ratings, view galleries, and send booking requests from a premium reservation interface."
        />
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setSearched(true);
          }}
          className="glass mb-6 grid gap-3 rounded-[2rem] p-4 md:grid-cols-[1fr_1fr_1fr_auto]"
        >
          <InputShell icon={<Hotel />} label="Destination">
            <input
              className="w-full bg-transparent text-sm outline-none"
              value={destination}
              onChange={(event) => {
                setDestination(event.target.value);
                setSearched(false);
              }}
              placeholder="Dubai, Maldives, Istanbul"
            />
          </InputShell>
          <InputShell icon={<CalendarDays />} label="Check-in">
            <input
              type="date"
              className="w-full bg-transparent text-sm outline-none"
              value={checkIn}
              onChange={(event) => setCheckIn(event.target.value)}
            />
          </InputShell>
          <InputShell icon={<Users />} label="Guests">
            <select
              value={guests}
              onChange={(event) => setGuests(event.target.value)}
              className="w-full bg-transparent text-sm outline-none"
            >
              <option className="bg-kapstone-navy">2 adults</option>
              <option className="bg-kapstone-navy">Family room</option>
              <option className="bg-kapstone-navy">Group booking</option>
            </select>
          </InputShell>
          <button className="rounded-3xl bg-kapstone-royal px-8 py-4 text-sm font-black text-white">Search</button>
        </form>
        {searched && (
          <p className="mb-4 rounded-2xl bg-white/10 px-4 py-3 text-sm text-slate-200">
            Showing {visibleHotels.length} hotel option{visibleHotels.length === 1 ? "" : "s"} for {destination || "your destination"}.
          </p>
        )}
        <div className="grid gap-5 lg:grid-cols-3">
          {visibleHotels.map((hotel) => (
            <article key={hotel.name} className="glass overflow-hidden rounded-[1.75rem]">
              <div className="h-56 bg-cover bg-center" style={{ backgroundImage: `url(${hotel.image})` }} />
              <div className="p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-xl font-bold">{hotel.name}</h3>
                    <p className="text-sm text-slate-400">{hotel.city}</p>
                  </div>
                  <span className="flex items-center gap-1 rounded-full bg-white/10 px-3 py-2 text-sm font-bold">
                    <Star className="h-4 w-4 fill-kapstone-orange text-kapstone-orange" /> {hotel.rating}
                  </span>
                </div>
                <div className="mt-5 flex items-center justify-between">
                  <span className="text-lg font-black text-kapstone-orange">{hotel.price}/night</span>
                  <button
                    onClick={() =>
                      onBook({
                        service: "Hotel",
                        title: hotel.name,
                        route: hotel.city,
                        date: checkIn,
                        amount: parsePrice(hotel.price),
                        details: `${hotel.rating} star guest rating, ${guests}`
                      })
                    }
                    className="rounded-full bg-white px-4 py-2 text-sm font-black text-kapstone-navy"
                  >
                    Book Hotel
                  </button>
                </div>
              </div>
            </article>
          ))}
          {visibleHotels.length === 0 && (
            <div className="glass rounded-[1.75rem] p-6 lg:col-span-3">
              <p className="font-display text-2xl font-bold">No hotels match that search.</p>
              <p className="mt-2 text-sm text-slate-300">Try Dubai, Maldives, or Istanbul from the current hotel inventory.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function WhyChoose() {
  return (
    <section className="px-4 py-20">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-5 lg:grid-cols-4">
          {stats.map(([value, label]) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, scale: 0.94 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="glass rounded-3xl p-6 text-center"
            >
              <p className="font-display text-4xl font-black text-white">{value}</p>
              <p className="mt-2 text-sm text-slate-300">{label}</p>
            </motion.div>
          ))}
        </div>
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {features.map(([title, copy, Icon]) => (
            <div key={title as string} className="rounded-3xl border border-white/10 bg-white/[0.055] p-5">
              <Icon className="mb-4 h-7 w-7 text-kapstone-cyan" />
              <h3 className="font-display text-lg font-bold">{title as string}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-300">{copy as string}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function DashboardPreview() {
  return (
    <section className="px-4 py-20">
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.3em] text-kapstone-cyan">Customer Dashboard</p>
          <h2 className="font-display text-3xl font-semibold sm:text-5xl">Every trip, document, and payment in one calm cockpit.</h2>
          <p className="mt-5 text-sm leading-7 text-slate-300">
            Users can access upcoming trips, booking history, saved travelers, invoices, ticket downloads,
            profile settings, and notifications after login.
          </p>
          <Link
            href="/dashboard"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-6 py-4 text-sm font-black text-kapstone-navy"
          >
            Open Dashboard <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="glass rounded-[2rem] p-5">
          <div className="grid gap-4 md:grid-cols-2">
            {[
              ["Upcoming trips", "Dubai family package", Ticket],
              ["Booking history", "18 completed bookings", Clock3],
              ["Saved travelers", "6 traveler profiles", Users],
              ["Payment records", "Invoices and Razorpay refs", CreditCard],
              ["Download tickets", "PDF ticket vault", Download],
              ["Notifications", "Visa and fare alerts", Bell]
            ].map(([title, copy, Icon]) => (
              <div key={title as string} className="rounded-3xl bg-white/[0.07] p-5">
                <Icon className="mb-4 h-6 w-6 text-kapstone-orange" />
                <h3 className="font-display text-lg font-bold">{title as string}</h3>
                <p className="mt-2 text-sm text-slate-300">{copy as string}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function AuthPaymentSection({ onAuthOpen }: { onAuthOpen: () => void }) {
  return (
    <section className="px-4 py-20">
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-2">
        <button onClick={onAuthOpen} className="glass rounded-[2rem] p-6 text-left transition hover:border-cyan-200/30">
          <div className="mb-6 flex items-center gap-3">
            <User className="h-6 w-6 text-kapstone-cyan" />
            <h2 className="font-display text-2xl font-bold">Authentication</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {["Login", "Signup", "Forgot password", "OTP/email verification", "Google login support"].map((item) => (
              <div key={item} className="flex items-center gap-3 rounded-2xl bg-white/[0.07] p-4 text-sm">
                <Check className="h-4 w-4 text-kapstone-cyan" />
                {item}
              </div>
            ))}
          </div>
        </button>
        <div className="glass rounded-[2rem] p-6">
          <div className="mb-6 flex items-center gap-3">
            <WalletCards className="h-6 w-6 text-kapstone-orange" />
            <h2 className="font-display text-2xl font-bold">Razorpay Checkout</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {["UPI", "Cards", "Net banking", "Booking confirmation", "Payment success animation", "Invoice generation structure"].map(
              (item) => (
                <div key={item} className="flex items-center gap-3 rounded-2xl bg-white/[0.07] p-4 text-sm">
                  <Check className="h-4 w-4 text-kapstone-orange" />
                  {item}
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function Testimonials() {
  return (
    <section className="overflow-hidden px-4 py-20">
      <SectionHeader
        eyebrow="Testimonials"
        title="Passport-stamped trust"
        copy="Auto-scrolling glass reviews designed to feel like premium travel documents."
      />
      <div className="hide-scrollbar flex gap-4 overflow-x-auto pb-3">
        {[...testimonials, ...testimonials].map(([quote, name, place], index) => (
          <motion.div
            key={`${name}-${index}`}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass min-w-[300px] rounded-[1.75rem] p-5 sm:min-w-[420px]"
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-cyan-200 to-blue-500 font-black text-kapstone-navy">
                {name.charAt(0)}
              </div>
              <span className="-rotate-6 rounded-full border border-kapstone-orange/50 px-4 py-2 text-xs font-black uppercase tracking-[0.2em] text-orange-200">
                Verified
              </span>
            </div>
            <p className="text-sm leading-7 text-slate-200">&quot;{quote}&quot;</p>
            <p className="mt-5 font-bold">{name}</p>
            <p className="text-xs text-slate-400">{place}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function Contact() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    message: ""
  });
  const [sent, setSent] = useState("");

  function updateForm(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function submitInquiry(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const inquiry = {
      id: newId("INQ"),
      name: form.name || "Kapstone traveler",
      phone: form.phone || "+91 8592992649",
      email: form.email || "traveler@example.com",
      message: form.message || "General travel inquiry",
      createdAt: new Date().toISOString()
    };
    saveInquiry(inquiry);
    setSent(`Inquiry saved: ${inquiry.id}`);
    setForm({ name: "", phone: "", email: "", message: "" });
  }

  return (
    <section id="contact" className="px-4 py-20">
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.3em] text-kapstone-cyan">Contact & Support</p>
          <h2 className="font-display text-3xl font-semibold sm:text-5xl">Travel help that actually stays close.</h2>
          <div className="mt-6 space-y-3">
            {["+91 48985024", "+91 8592992649", "+91 9846226221"].map((phone) => (
              <a key={phone} href={`tel:${phone.replaceAll(" ", "")}`} className="glass flex items-center gap-3 rounded-2xl p-4">
                <MessageCircle className="h-5 w-5 text-kapstone-cyan" />
                <span className="font-bold">{phone}</span>
              </a>
            ))}
          </div>
          <div className="mt-5 flex gap-3">
            {[
              ["Instagram", Camera, "https://www.instagram.com/"],
              ["WhatsApp", Send, "https://wa.me/918592992649"],
              ["Travel videos", Play, "https://www.youtube.com/"],
              ["Email", Mail, "mailto:hello@kapstonetravels.com"]
            ].map(([label, Icon, href]) => (
              <a
                key={label as string}
                href={href as string}
                target={(href as string).startsWith("http") ? "_blank" : undefined}
                rel={(href as string).startsWith("http") ? "noreferrer" : undefined}
                aria-label={label as string}
                className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/15"
              >
                <Icon className="h-5 w-5" />
              </a>
            ))}
          </div>
        </div>
        <form onSubmit={submitInquiry} className="glass rounded-[2rem] p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <input value={form.name} onChange={(event) => updateForm("name", event.target.value)} className="rounded-2xl border border-white/10 bg-white/10 px-4 py-4 text-sm outline-none" placeholder="Name" />
            <input value={form.phone} onChange={(event) => updateForm("phone", event.target.value)} className="rounded-2xl border border-white/10 bg-white/10 px-4 py-4 text-sm outline-none" placeholder="Phone" />
            <input value={form.email} onChange={(event) => updateForm("email", event.target.value)} className="rounded-2xl border border-white/10 bg-white/10 px-4 py-4 text-sm outline-none sm:col-span-2" placeholder="Email" />
            <textarea
              value={form.message}
              onChange={(event) => updateForm("message", event.target.value)}
              className="min-h-32 rounded-2xl border border-white/10 bg-white/10 px-4 py-4 text-sm outline-none sm:col-span-2"
              placeholder="Where do you want to go?"
            />
          </div>
          {sent && <p className="mt-4 rounded-2xl bg-emerald-400/10 px-4 py-3 text-sm text-emerald-100">{sent}</p>}
          <button className="mt-4 w-full rounded-2xl bg-white px-5 py-4 text-sm font-black text-kapstone-navy">Send Inquiry</button>
          <iframe
            title="Kapstone location map"
            src="https://www.google.com/maps?q=Kapstone%20Tours%20and%20Travels&output=embed"
            loading="lazy"
            className="mt-5 h-64 w-full rounded-3xl border border-white/10"
          />
        </form>
      </div>
    </section>
  );
}

function Footer() {
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState("");

  function joinNewsletter(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = newsletterEmail.trim();
    if (!email.includes("@")) {
      setNewsletterStatus("Enter a valid email address.");
      return;
    }

    saveInquiry({
      id: newId("NEWS"),
      name: "Newsletter subscriber",
      phone: "",
      email,
      message: "Newsletter signup",
      createdAt: new Date().toISOString()
    });
    setNewsletterStatus("Newsletter signup saved.");
    setNewsletterEmail("");
  }

  return (
    <footer className="relative overflow-hidden px-4 pb-24 pt-16 lg:pb-10">
      <div className="absolute bottom-0 left-0 h-28 w-full bg-[radial-gradient(ellipse_at_bottom,rgba(37,99,235,.35),transparent_70%)]" />
      <div className="mx-auto grid max-w-7xl gap-8 border-t border-white/10 pt-8 md:grid-cols-[1.2fr_0.8fr_0.8fr_1fr]">
        <div>
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-kapstone-navy">
              <Plane className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-lg font-black">Kapstone Tours & Travels</p>
              <p className="text-xs text-cyan-100/70">Your Gateway to the World</p>
            </div>
          </div>
          <p className="max-w-sm text-sm leading-7 text-slate-300">
            Flights, visa assistance, hotels, Umrah packages, domestic tours, international journeys, and custom travel planning.
          </p>
        </div>
        <div>
          <p className="mb-4 font-bold">Quick links</p>
          {navItems.map((item) => (
            <a key={item} href={item === "Flights" ? "/flights" : `/#${item.toLowerCase()}`} className="block py-1 text-sm text-slate-300">
              {item}
            </a>
          ))}
        </div>
        <div>
          <p className="mb-4 font-bold">Future ready</p>
          {["AI assistant", "Live booking engine", "Admin panel", "Push notifications"].map((item) => (
            <p key={item} className="py-1 text-sm text-slate-300">
              {item}
            </p>
          ))}
        </div>
        <div>
          <p className="mb-4 font-bold">Newsletter</p>
          <form onSubmit={joinNewsletter} className="flex rounded-full border border-white/10 bg-white/10 p-1">
            <input
              value={newsletterEmail}
              onChange={(event) => setNewsletterEmail(event.target.value)}
              className="min-w-0 flex-1 bg-transparent px-4 text-sm outline-none"
              placeholder="Email address"
              type="email"
            />
            <button className="rounded-full bg-white px-4 py-3 text-sm font-black text-kapstone-navy">Join</button>
          </form>
          {newsletterStatus && <p className="mt-3 text-xs text-cyan-100">{newsletterStatus}</p>}
          <Plane className="mt-8 h-7 w-7 rotate-45 text-kapstone-cyan animate-float" />
        </div>
      </div>
    </footer>
  );
}

function BottomNav() {
  return (
    <div className="fixed bottom-3 left-3 right-3 z-50 grid grid-cols-5 rounded-full border border-white/12 bg-[#081120]/80 p-2 shadow-2xl backdrop-blur-xl lg:hidden">
      {[
        ["Home", Earth, "/#home"],
        ["Flights", Plane, "/flights"],
        ["Packages", Ticket, "/#packages"],
        ["Hotels", Hotel, "/#hotels"],
        ["Contact", MessageCircle, "/#contact"]
      ].map(([label, Icon, href]) => (
        <a key={label as string} href={href as string} className="flex flex-col items-center gap-1 rounded-full px-2 py-2 text-[10px] text-slate-200">
          <Icon className="h-4 w-4" />
          {label as string}
        </a>
      ))}
    </div>
  );
}

function FloatingSupport() {
  return (
    <a
      href="https://wa.me/918592992649"
      target="_blank"
      rel="noreferrer"
      className="fixed bottom-24 right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-white shadow-[0_0_40px_rgba(16,185,129,.55)] lg:bottom-6"
      aria-label="WhatsApp support"
    >
      <MessageCircle className="h-6 w-6" />
    </a>
  );
}

export default function KapstoneExperience() {
  useMouseGlow();
  const [bookingDraft, setBookingDraft] = useState<BookingDraft | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [user, setUser] = useState<LocalUser | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setUser(getLocalUser()), 0);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <main className="aurora min-h-screen overflow-hidden">
      <SmoothScroll />
      <Navbar onAuthOpen={() => setAuthOpen(true)} user={user} />
      <Hero />
      <BookingWidget />
      <Packages onBook={setBookingDraft} />
      <VisaSection onBook={setBookingDraft} />
      <HotelsSection onBook={setBookingDraft} />
      <WhyChoose />
      <DashboardPreview />
      <AuthPaymentSection onAuthOpen={() => setAuthOpen(true)} />
      <Testimonials />
      <Contact />
      <Footer />
      <FloatingSupport />
      <BottomNav />
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} onAuth={(nextUser) => setUser(nextUser)} />
      <BookingModal draft={bookingDraft} onClose={() => setBookingDraft(null)} />
    </main>
  );
}
