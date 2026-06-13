export type BookingDraft = {
  service: "Flight" | "Package" | "Visa" | "Hotel" | "Custom";
  title: string;
  route?: string;
  date?: string;
  amount: number;
  details?: string;
};

export type BookingRecord = BookingDraft & {
  id: string;
  status: "Confirmed" | "Inquiry received" | "Payment pending";
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  createdAt: string;
  paymentId?: string;
  invoiceNumber?: string;
};

export type InquiryRecord = {
  id: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  createdAt: string;
};

export type LocalUser = {
  name: string;
  email: string;
};

const BOOKINGS_KEY = "kapstone.bookings";
const INQUIRIES_KEY = "kapstone.inquiries";
const USER_KEY = "kapstone.user";

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const value = window.localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event("kapstone-storage"));
}

export function getBookings() {
  return readJson<BookingRecord[]>(BOOKINGS_KEY, []);
}

export function saveBooking(record: BookingRecord) {
  const bookings = [record, ...getBookings()];
  writeJson(BOOKINGS_KEY, bookings);
  return bookings;
}

export function getInquiries() {
  return readJson<InquiryRecord[]>(INQUIRIES_KEY, []);
}

export function saveInquiry(record: InquiryRecord) {
  const inquiries = [record, ...getInquiries()];
  writeJson(INQUIRIES_KEY, inquiries);
  return inquiries;
}

export function getLocalUser() {
  return readJson<LocalUser | null>(USER_KEY, null);
}

export function saveLocalUser(user: LocalUser) {
  writeJson(USER_KEY, user);
  return user;
}

export function clearLocalUser() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(USER_KEY);
}

export function parsePrice(price: string) {
  const value = Number(price.replace(/[^\d]/g, ""));
  return Number.isFinite(value) ? value : 0;
}

export function newId(prefix: string) {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}`;
}
