"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Check, CreditCard, Loader2, Phone, User, X } from "lucide-react";
import {
  getLocalUser,
  newId,
  saveBooking,
  type BookingDraft,
  type BookingRecord
} from "@/lib/localTravel";
import { runPaymentCheckout } from "@/lib/razorpayCheckout";

type BookingModalProps = {
  draft: BookingDraft | null;
  onClose: () => void;
  onComplete?: (booking: BookingRecord) => void;
};

type PaymentOrderResponse = {
  mode?: "live" | "demo";
  keyId?: string;
  message?: string;
  order?: {
    id?: string;
    amount?: number;
    currency?: string;
  };
  error?: string;
};

type PaymentVerifyResponse = {
  verified?: boolean;
  error?: string;
};

type BookingConfirmationResponse = {
  bookingId?: string;
  invoice?: {
    number?: string;
  };
  error?: string;
};

export default function BookingModal({ draft, onClose, onComplete }: BookingModalProps) {
  const [name, setName] = useState("Kapstone Traveler");
  const [email, setEmail] = useState("traveler@example.com");
  const [phone, setPhone] = useState("+91 8592992649");
  const [status, setStatus] = useState<"idle" | "paying" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const user = getLocalUser();
      if (user) {
        setName(user.name);
        setEmail(user.email);
      }
      setStatus("idle");
      setMessage("");
    }, 0);
    return () => window.clearTimeout(timer);
  }, [draft]);

  const serviceFee = useMemo(() => {
    if (!draft) return 0;
    return Math.max(0, Math.round(draft.amount * 0.02));
  }, [draft]);

  if (!draft) return null;

  const payable = draft.amount + serviceFee;

  async function confirmBooking() {
    if (!draft) return;
    if (!name.trim() || !email.includes("@") || phone.trim().length < 7) {
      setStatus("error");
      setMessage("Please enter a valid name, email, and phone number.");
      return;
    }

    setStatus("paying");
    setMessage("Creating secure payment...");

    try {
      const orderResponse = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: payable,
          service: `${draft.service}: ${draft.title}`
        })
      });
      const orderData = (await orderResponse.json().catch(() => ({}))) as PaymentOrderResponse;
      if (!orderResponse.ok) {
        throw new Error(orderData.error ?? "Could not create payment order.");
      }

      const orderId = orderData.order?.id;
      const amountPaise = orderData.order?.amount ?? Math.round(payable * 100);
      const currency = orderData.order?.currency ?? "INR";
      const paymentMode = orderData.mode === "live" ? "live" : "demo";

      if (!orderId) {
        throw new Error("Payment order was not created.");
      }

      setMessage(
        paymentMode === "live"
          ? "Opening Razorpay checkout..."
          : "Demo checkout active. Confirming booking..."
      );

      const payment = await runPaymentCheckout(paymentMode, {
        keyId: orderData.keyId ?? process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? "",
        amountPaise,
        currency,
        orderId,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        description: `${draft.service}: ${draft.title}`
      });

      const verifyResponse = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: payment.razorpay_order_id,
          paymentId: payment.razorpay_payment_id,
          signature: payment.razorpay_signature
        })
      });
      const verification = (await verifyResponse.json().catch(() => ({}))) as PaymentVerifyResponse;
      if (!verifyResponse.ok || !verification.verified) {
        throw new Error(verification.error ?? "Payment verification failed.");
      }

      setMessage("Payment received. Confirming your booking...");

      const confirmationResponse = await fetch("/api/bookings/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: payable,
          service: `${draft.service}: ${draft.title}`,
          customer: name.trim()
        })
      });
      const confirmation = (await confirmationResponse.json().catch(() => ({}))) as BookingConfirmationResponse;
      if (!confirmationResponse.ok) {
        throw new Error(confirmation.error ?? "Could not confirm booking.");
      }

      const booking: BookingRecord = {
        ...draft,
        amount: payable,
        id: confirmation.bookingId ?? newId("KAP"),
        status: "Confirmed",
        customer: { name: name.trim(), email: email.trim(), phone: phone.trim() },
        createdAt: new Date().toISOString(),
        paymentId: payment.razorpay_payment_id,
        invoiceNumber: confirmation.invoice?.number
      };

      saveBooking(booking);
      setStatus("done");
      setMessage(`Booking confirmed: ${booking.id}`);
      onComplete?.(booking);
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Could not complete booking. Please try again.");
    }
  }

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-kapstone-navy/85 px-4 backdrop-blur-xl">
      <div className="glass max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[1.75rem] p-5">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-kapstone-cyan">{draft.service} Booking</p>
            <h2 className="mt-2 font-display text-3xl font-black text-white">{draft.title}</h2>
            <p className="mt-2 text-sm text-slate-300">{draft.route || draft.details || "Assisted by Kapstone support"}</p>
          </div>
          <button onClick={onClose} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 sm:col-span-1">
            <span className="mb-2 flex items-center gap-2 text-xs font-bold text-cyan-100/70">
              <User className="h-4 w-4" /> Name
            </span>
            <input value={name} onChange={(event) => setName(event.target.value)} className="w-full bg-transparent text-sm outline-none" />
          </label>
          <label className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 sm:col-span-1">
            <span className="mb-2 text-xs font-bold text-cyan-100/70">Email</span>
            <input value={email} onChange={(event) => setEmail(event.target.value)} className="w-full bg-transparent text-sm outline-none" />
          </label>
          <label className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 sm:col-span-1">
            <span className="mb-2 flex items-center gap-2 text-xs font-bold text-cyan-100/70">
              <Phone className="h-4 w-4" /> Phone
            </span>
            <input value={phone} onChange={(event) => setPhone(event.target.value)} className="w-full bg-transparent text-sm outline-none" />
          </label>
        </div>

        <div className="mt-4 rounded-3xl bg-white/[0.07] p-5">
          <div className="flex items-center justify-between text-sm text-slate-300">
            <span>Base amount</span>
            <span>₹{draft.amount.toLocaleString("en-IN")}</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-sm text-slate-300">
            <span>Service and convenience fee</span>
            <span>₹{serviceFee.toLocaleString("en-IN")}</span>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
            <span className="font-bold">Payable now</span>
            <span className="font-display text-3xl font-black text-kapstone-orange">₹{payable.toLocaleString("en-IN")}</span>
          </div>
        </div>

        {message && (
          <div
            className={`mt-4 flex items-center gap-2 rounded-2xl p-4 text-sm ${
              status === "error" ? "bg-red-500/10 text-red-100" : "bg-emerald-400/10 text-emerald-100"
            }`}
          >
            <Check className="h-4 w-4" /> {message}
          </div>
        )}

        <button
          onClick={confirmBooking}
          disabled={status === "paying" || status === "done"}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-5 py-4 text-sm font-black text-kapstone-navy disabled:cursor-not-allowed disabled:opacity-70"
        >
          {status === "paying" ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
          {status === "done" ? "Payment Successful" : "Pay with Razorpay"}
        </button>
        {status === "done" && (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <button onClick={onClose} className="rounded-2xl bg-white/10 px-5 py-4 text-sm font-bold text-white">
              Close
            </button>
            <Link href="/dashboard" className="rounded-2xl bg-kapstone-royal px-5 py-4 text-center text-sm font-black text-white">
              View Dashboard
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
