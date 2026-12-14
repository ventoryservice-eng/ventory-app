import type { BusinessModelId, PlanId } from "../types/market";

export const PADDLE_CLIENT_TOKEN =
  (import.meta.env.VITE_PADDLE_CLIENT_TOKEN as string | undefined)?.trim() ||
  "live_45bee77534b191055c4e39d3f41";

export const PADDLE_PRICE_IDS: Record<PlanId, string> = {
  starter: "pri_01m8ybtrk3185pfgggcs1ymw0d",
  basic: "pri_01m8ybwaajav9t3bv65c58fq2b",
  premium: "pri_01m8yby57r607zmdepesd8272e",
};

interface PaddleEventPayload {
  name?: string;
  type?: string;
  code?: string;
  detail?: string;
  documentation_url?: string;
  errors?: Array<{ field?: string; message?: string }>;
  data?: {
    transaction_id?: string;
    subscription_id?: string;
    customer?: { id?: string; email?: string };
    error?: { detail?: string; message?: string; code?: string };
  };
  error?: {
    detail?: string;
    message?: string;
    code?: string;
  };
}

interface PaddleGlobal {
  Environment?: {
    set: (env: "sandbox" | "production") => void;
  };
  Initialize: (options: {
    token: string;
    eventCallback?: (event: PaddleEventPayload) => void;
  }) => void;
  Checkout: {
    open: (options: {
      items: Array<{ priceId: string; quantity: number }>;
      customer?: { email?: string };
      customData?: Record<string, string>;
      settings?: {
        displayMode?: "overlay" | "inline";
        theme?: "light" | "dark";
        locale?: string;
        allowLogout?: boolean;
      };
    }) => void;
  };
}

declare global {
  interface Window {
    Paddle?: PaddleGlobal;
  }
}

export interface PaddleCheckoutHandlers {
  onCompleted: (details: {
    transactionId: string;
    subscriptionId?: string;
    customerId?: string;
  }) => void;
  onClosed: () => void;
  onError: (message: string) => void;
}

let paddleInitialized = false;
let activeHandlers: PaddleCheckoutHandlers | null = null;

function formatPaddleError(event: PaddleEventPayload): string {
  const code = (event.code || event.error?.code || event.data?.error?.code || "").trim();
  const detail = (
    event.detail ||
    event.error?.detail ||
    event.error?.message ||
    event.data?.error?.detail ||
    event.data?.error?.message ||
    ""
  ).trim();
  const fieldErrs = Array.isArray(event.errors)
    ? event.errors
        .map((e) => [e.field, e.message].filter(Boolean).join(": "))
        .filter(Boolean)
        .join("; ")
    : "";

  const host = typeof window !== "undefined" ? window.location.hostname : "";
  const isAiStudioPreview = host.endsWith(".run.app");
  const combined = `${code} ${detail} ${fieldErrs}`.toLowerCase();

  if (isAiStudioPreview) {
    return `You are viewing the AI Studio preview (${host}). Live Paddle checkout only works on your approved Vercel domain — please open https://ventory-app-vert.vercel.app/ to test checkout.${code ? ` (Paddle: ${code})` : ""}`;
  }

  if (combined.includes("default_checkout_url")) {
    return `Paddle Default Payment Link is missing or invalid in Paddle → Checkout → Checkout settings. Set it to https://ventory-app-vert.vercel.app (${code || "default_checkout_url"}).`;
  }

  if (
    combined.includes("domain") ||
    combined.includes("approved") ||
    combined.includes("origin") ||
    combined.includes("checkout_not_enabled") ||
    combined.includes("website")
  ) {
    return `Paddle live checkout is not active for "${host}" yet (make sure Website Approval status is Approved, not Pending, in Paddle → Checkout → Website approval).${code ? ` (${code})` : ""}`;
  }

  const summary = [code ? `[${code}]` : "", detail, fieldErrs].filter(Boolean).join(" ");
  return (
    summary ||
    "Paddle checkout could not open right now. Make sure you are on https://ventory-app-vert.vercel.app/ and that Paddle Website Approval & account verification are marked Approved (not Pending)."
  );
}

async function waitForPaddleScript(timeoutMs = 10000): Promise<PaddleGlobal> {
  if (window.Paddle) return window.Paddle;

  const existingScript = document.querySelector<HTMLScriptElement>(
    'script[src*="cdn.paddle.com/paddle/v2/paddle.js"]'
  );
  if (!existingScript) {
    const script = document.createElement("script");
    script.src = "https://cdn.paddle.com/paddle/v2/paddle.js";
    script.async = true;
    document.head.appendChild(script);
  }

  const startedAt = Date.now();
  while (Date.now() - startedAt < timeoutMs) {
    if (window.Paddle) return window.Paddle;
    await new Promise((resolve) => window.setTimeout(resolve, 100));
  }

  throw new Error(
    "Paddle checkout script could not be loaded. Check your connection or ad blocker and try again."
  );
}

export async function openPaddlePlanCheckout(params: {
  planId: PlanId;
  email?: string;
  userId?: string;
  businessModel: BusinessModelId;
  handlers: PaddleCheckoutHandlers;
}): Promise<void> {
  const priceId = PADDLE_PRICE_IDS[params.planId];
  if (!priceId) {
    throw new Error("Missing Paddle Price ID for the selected plan.");
  }

  const paddle = await waitForPaddleScript();
  activeHandlers = params.handlers;

  if (!paddleInitialized) {
    try {
      const env = PADDLE_CLIENT_TOKEN.startsWith("test_") ? "sandbox" : "production";
      paddle.Environment?.set(env);
    } catch {
      // Ignore if environment was already set
    }

    paddle.Initialize({
      token: PADDLE_CLIENT_TOKEN,
      eventCallback: (event) => {
        if (!activeHandlers) return;
        if (event.name === "checkout.completed") {
          const txnId = event.data?.transaction_id;
          if (txnId) {
            activeHandlers.onCompleted({
              transactionId: txnId,
              subscriptionId: event.data?.subscription_id,
              customerId: event.data?.customer?.id,
            });
          } else {
            activeHandlers.onError(
              "Checkout completed without a transaction reference. Please contact support."
            );
          }
        } else if (event.name === "checkout.closed") {
          activeHandlers.onClosed();
        } else if (event.name === "checkout.error") {
          activeHandlers.onError(formatPaddleError(event));
        }
      },
    });
    paddleInitialized = true;
  }

  paddle.Checkout.open({
    items: [{ priceId, quantity: 1 }],
    ...(params.email ? { customer: { email: params.email } } : {}),
    customData: {
      planId: params.planId,
      businessModel: params.businessModel,
      ...(params.userId ? { userId: params.userId } : {}),
    },
    settings: {
      displayMode: "overlay",
      theme: "light",
      locale: "en",
      allowLogout: false,
    },
  });
}

export async function verifyPaddleTransactionOnServer(params: {
  transactionId: string;
  planId: PlanId;
}): Promise<{
  verified: boolean;
  planId: PlanId;
  transactionId: string;
  subscriptionId?: string;
  customerId?: string;
  cardBrand: string;
  cardLast4?: string;
  cardVerifiedAt: string;
}> {
  const res = await fetch("/api/billing/paddle/verify-transaction", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  const data = (await res.json()) as {
    verified?: boolean;
    planId?: PlanId;
    transactionId?: string;
    subscriptionId?: string;
    customerId?: string;
    cardBrand?: string;
    cardLast4?: string;
    cardVerifiedAt?: string;
    error?: string;
  };
  if (!res.ok || !data.verified || !data.transactionId) {
    throw new Error(data.error || "Could not verify Paddle transaction.");
  }
  return {
    verified: true,
    planId: data.planId ?? params.planId,
    transactionId: data.transactionId,
    subscriptionId: data.subscriptionId,
    customerId: data.customerId,
    cardBrand: data.cardBrand || "Paddle",
    cardLast4: data.cardLast4,
    cardVerifiedAt: data.cardVerifiedAt || new Date().toISOString(),
  };
}

export async function cancelPaddleSubscriptionOnServer(
  subscriptionId: string
): Promise<void> {
  const res = await fetch("/api/billing/paddle/cancel-subscription", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ subscriptionId }),
  });
  const data = (await res.json()) as { canceled?: boolean; error?: string };
  if (!res.ok || !data.canceled) {
    throw new Error(data.error || "Could not cancel Paddle subscription.");
  }
}
