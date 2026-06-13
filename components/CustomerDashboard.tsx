"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Bell,
  CalendarDays,
  CreditCard,
  Download,
  FileCheck2,
  Plane,
  Settings,
  ShieldCheck,
  Ticket,
  UserRound,
  Users,
  WalletCards
} from "lucide-react";
import SmoothScroll from "./SmoothScroll";
import { getBookings, getInquiries, getLocalUser, type BookingRecord, type InquiryRecord } from "@/lib/localTravel";

export default function CustomerDashboard() {
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [userName, setUserName] = useState("traveler");

  function refreshDashboard() {
    setBookings(getBookings());
    setInquiries(getInquiries());
    setUserName(getLocalUser()?.name ?? "traveler");
  }

  useEffect(() => {
    const timer = window.setTimeout(refreshDashboard, 0);
    const onFocus = () => refreshDashboard();
    const onStorage = () => refreshDashboard();
    window.addEventListener("focus", onFocus);
    window.addEventListener("storage", onStorage);
    window.addEventListener("kapstone-storage", onStorage);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("kapstone-storage", onStorage);
    };
  }, []);

  const dashboardCards = useMemo(
    () => [
      ["Upcoming trips", bookings[0]?.title ?? "No trips booked yet", bookings[0]?.date ?? "Ready to plan", Ticket],
      ["Booking history", `${bookings.length} saved bookings`, bookings[0]?.id ?? "Book from home or flights", FileCheck2],
      ["Saved travelers", userName === "traveler" ? "Guest profile" : userName, "Local account profile", Users],
      [
        "Payment records",
        `₹${bookings.reduce((sum, booking) => sum + booking.amount, 0).toLocaleString("en-IN")}`,
        "Mock Razorpay orders",
        WalletCards
      ],
      ["Tickets", bookings.length ? "Invoices ready" : "No documents yet", `${bookings.length} downloadable records`, Download],
      ["Notifications", `${inquiries.length} support inquiries`, inquiries[0]?.id ?? "No unread updates", Bell]
    ],
    [bookings, inquiries, userName]
  );

  function downloadBooking(booking: BookingRecord) {
    const invoice = [
      "Kapstone Tours & Travels",
      `Invoice: ${booking.invoiceNumber ?? booking.id}`,
      `Booking: ${booking.id}`,
      `Customer: ${booking.customer.name}`,
      `Service: ${booking.service}`,
      `Title: ${booking.title}`,
      `Route: ${booking.route ?? "Assisted booking"}`,
      `Amount: INR ${booking.amount}`,
      `Status: ${booking.status}`,
      `Created: ${booking.createdAt}`
    ].join("\n");
    const blob = new Blob([invoice], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${booking.invoiceNumber ?? booking.id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="aurora noise min-h-screen px-4 py-6">
      <SmoothScroll />
      <div className="mx-auto max-w-7xl">
        <header className="glass mb-6 flex items-center justify-between rounded-full px-4 py-3">
          <Link href="/" className="flex items-center gap-3 text-sm font-bold">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-kapstone-navy">
              <ArrowLeft className="h-5 w-5" />
            </span>
            Home
          </Link>
          <div className="flex items-center gap-3">
            <button className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10">
              <Bell className="h-5 w-5" />
            </button>
            <button className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-kapstone-navy">
              <UserRound className="h-5 w-5" />
            </button>
          </div>
        </header>

        <section className="grid gap-6 lg:grid-cols-[280px_1fr]">
          <aside className="glass h-max rounded-[2rem] p-5">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-kapstone-royal text-white">
                <Plane className="h-6 w-6" />
              </div>
              <div>
                <p className="font-display text-lg font-black">Kapstone ID</p>
                <p className="text-xs text-slate-400">KT-TRAVELER-2026</p>
              </div>
            </div>
            <nav className="space-y-2">
              {[
                ["Trips", Ticket],
                ["Travelers", Users],
                ["Payments", CreditCard],
                ["Profile", UserRound],
                ["Settings", Settings]
              ].map(([label, Icon]) => (
                <button
                  key={label as string}
                  className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm text-slate-200 hover:bg-white/10"
                >
                  <Icon className="h-4 w-4 text-kapstone-cyan" /> {label as string}
                </button>
              ))}
            </nav>
          </aside>

          <div>
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 overflow-hidden rounded-[2rem] border border-white/10 bg-[url('https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1600&q=80')] bg-cover bg-center p-6"
            >
              <div className="max-w-2xl">
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.3em] text-kapstone-cyan">Customer Dashboard</p>
                <h1 className="font-display text-4xl font-black sm:text-6xl">Good evening, {userName}.</h1>
                <p className="mt-4 text-sm leading-7 text-slate-200">
                  Upcoming trips, booking history, saved travelers, payments, tickets, and notifications are arranged for quick access.
                </p>
              </div>
            </motion.div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {dashboardCards.map(([title, value, meta, Icon], index) => (
                <motion.div
                  key={title as string}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.06 }}
                  className="glass rounded-3xl p-5"
                >
                  <Icon className="mb-5 h-7 w-7 text-kapstone-orange" />
                  <p className="text-sm text-slate-400">{title as string}</p>
                  <h2 className="mt-1 font-display text-2xl font-black">{value as string}</h2>
                  <p className="mt-3 text-xs text-kapstone-cyan">{meta as string}</p>
                </motion.div>
              ))}
            </div>

            <section className="glass mt-6 rounded-[2rem] p-5">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold">Support Inquiries</h2>
                <Bell className="h-5 w-5 text-kapstone-cyan" />
              </div>
              <div className="space-y-3">
                {inquiries.length === 0 && (
                  <div className="rounded-3xl bg-white/[0.06] p-6 text-sm text-slate-300">
                    Contact form and newsletter signups will appear here.
                  </div>
                )}
                {inquiries.slice(0, 5).map((inquiry) => (
                  <div key={inquiry.id} className="rounded-3xl bg-white/[0.06] p-4">
                    <p className="font-bold">{inquiry.name}</p>
                    <p className="mt-1 text-sm text-slate-300">{inquiry.message}</p>
                    <p className="mt-2 text-xs text-slate-500">
                      {inquiry.id} &bull; {inquiry.email || inquiry.phone}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="glass mt-6 rounded-[2rem] p-5">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold">Trip Timeline</h2>
                <CalendarDays className="h-5 w-5 text-kapstone-cyan" />
              </div>
              <div className="space-y-3">
                {bookings.length === 0 && (
                  <div className="rounded-3xl bg-white/[0.06] p-6 text-sm text-slate-300">
                    No bookings yet. Book a flight, hotel, visa, or package and it will appear here.
                  </div>
                )}
                {bookings.map((booking) => (
                  <div key={booking.id} className="grid gap-3 rounded-3xl bg-white/[0.06] p-4 md:grid-cols-[1fr_1fr_1fr_auto_auto] md:items-center">
                    <div>
                      <p className="font-display text-xl font-black">{booking.title}</p>
                      <p className="text-xs text-slate-400">{booking.route || booking.details || booking.service}</p>
                    </div>
                    <p className="text-sm text-slate-200">{booking.service} &bull; ₹{booking.amount.toLocaleString("en-IN")}</p>
                    <p className="flex items-center gap-2 text-sm text-slate-300">
                      <ShieldCheck className="h-4 w-4 text-kapstone-cyan" /> {booking.invoiceNumber ?? booking.paymentId ?? "Assisted by Kapstone"}
                    </p>
                    <span className="rounded-full bg-white/10 px-4 py-2 text-center text-xs font-bold text-cyan-100">{booking.status}</span>
                    <button
                      onClick={() => downloadBooking(booking)}
                      className="flex items-center justify-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-black text-kapstone-navy"
                    >
                      <Download className="h-4 w-4" /> Invoice
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}
