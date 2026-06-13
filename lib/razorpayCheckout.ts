type RazorpayHandlerResponse = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};

type RazorpayCheckoutOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: { name: string; email: string; contact: string };
  theme: { color: string };
  handler: (response: RazorpayHandlerResponse) => void;
  modal?: { ondismiss?: () => void };
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => {
      open: () => void;
      on: (event: string, handler: () => void) => void;
    };
  }
}

export type CheckoutInput = {
  keyId: string;
  amountPaise: number;
  currency: string;
  orderId: string;
  name: string;
  email: string;
  phone: string;
  description: string;
};

function loadRazorpayScript() {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Checkout is only available in the browser."));
  }

  if (window.Razorpay) return Promise.resolve();

  return new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-razorpay="true"]');
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Failed to load Razorpay checkout.")), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.dataset.razorpay = "true";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Razorpay checkout."));
    document.body.appendChild(script);
  });
}

function openLiveCheckout(input: CheckoutInput) {
  return new Promise<RazorpayHandlerResponse>((resolve, reject) => {
    if (!window.Razorpay) {
      reject(new Error("Razorpay checkout is unavailable."));
      return;
    }

    const checkout = new window.Razorpay({
      key: input.keyId,
      amount: input.amountPaise,
      currency: input.currency,
      name: "Kapstone Tours & Travels",
      description: input.description,
      order_id: input.orderId,
      prefill: {
        name: input.name,
        email: input.email,
        contact: input.phone.replace(/\s+/g, "")
      },
      theme: { color: "#2563eb" },
      handler: (response) => resolve(response),
      modal: {
        ondismiss: () => reject(new Error("Payment was cancelled."))
      }
    });

    checkout.on("payment.failed", () => reject(new Error("Payment failed. Please try again.")));
    checkout.open();
  });
}

export async function runPaymentCheckout(mode: "live" | "demo", input: CheckoutInput) {
  const isDemoOrder = input.orderId.startsWith("order_demo_") || mode === "demo" || !input.keyId;

  if (isDemoOrder) {
    await new Promise((resolve) => window.setTimeout(resolve, 700));
    return {
      razorpay_payment_id: `pay_demo_${Date.now()}`,
      razorpay_order_id: input.orderId,
      razorpay_signature: "demo"
    } satisfies RazorpayHandlerResponse;
  }

  await loadRazorpayScript();
  return openLiveCheckout(input);
}
