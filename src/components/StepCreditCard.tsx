import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CreditCard,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { SUBSCRIPTION_PLANS, getModelLabel } from "../data/marketData";
import {
  PADDLE_PRICE_IDS,
  cancelPaddleSubscriptionOnServer,
  openPaddlePlanCheckout,
  verifyPaddleTransactionOnServer,
} from "../services/paddleService";
import type { BusinessModelId, PlanId } from "../types/market";
import { BrandMark } from "./BrandMark";
import { SiteFooter } from "./SiteFooter";
import type { LegalDocId } from "../data/legalDocs";

interface StepCreditCardProps {
  userId?: string;
  email: string;
  fullName: string;
  businessModel: BusinessModelId;
  niche: string;
  selectedPlan: PlanId;
  existingCardBrand?: string;
  existingCardLast4?: string;
  existingPaddleSubscriptionId?: string;
  backLabel: string;
  onSelectPlan: (planId: PlanId) => void;
  onBack: () => void;
  onCardVerified: (details: {
    planId: PlanId;
    cardBrand: string;
    cardLast4?: string;
    cardVerifiedAt: string;
    paddleTransactionId?: string;
    paddleSubscriptionId?: string;
    paddleCustomerId?: string;
  }) => Promise<void> | void;
  onUseFreeTrialOnly: () => void;
  onCancelSubscription?: () => Promise<void> | void;
  onOpenLegal: (docId: LegalDocId) => void;
}

export const StepCreditCard: React.FC<StepCreditCardProps> = ({
  userId,
  email,
  fullName,
  businessModel,
  niche,
  selectedPlan,
  existingCardBrand,
  existingCardLast4,
  existingPaddleSubscriptionId,
  backLabel,
  onSelectPlan,
  onBack,
  onCardVerified,
  onUseFreeTrialOnly,
  onCancelSubscription,
  onOpenLegal,
}) => {
  const [submitting, setSubmitting] = useState(false);
  const [verifyingTxn, setVerifyingTxn] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [canceling, setCanceling] = useState(false);
  const [serverReady, setServerReady] = useState<boolean | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/billing/paddle/status")
      .then((res) => res.json())
      .then((data: { configured?: boolean }) => {
        if (active) {
          setServerReady(Boolean(data.configured));
        }
      })
      .catch(() => {
        if (active) setServerReady(null);
      });
    return () => {
      active = false;
    };
  }, []);

  const currentPlan = useMemo(
    () =>
      SUBSCRIPTION_PLANS.find((p) => p.id === selectedPlan) ?? SUBSCRIPTION_PLANS[1],
    [selectedPlan]
  );

  const modelLabel = getModelLabel(businessModel);

  const handleOpenPaddle = async () => {
    if (submitting || verifyingTxn) return;
    setError("");
    setSubmitting(true);

    try {
      await openPaddlePlanCheckout({
        planId: selectedPlan,
        email: email || undefined,
        userId,
        businessModel,
        handlers: {
          onCompleted: async ({ transactionId, subscriptionId, customerId }) => {
            setSubmitting(false);
            setVerifyingTxn(true);
            try {
              const verified = await verifyPaddleTransactionOnServer({
                transactionId,
                planId: selectedPlan,
              });
              await onCardVerified({
                planId: verified.planId,
                cardBrand: verified.cardBrand,
                cardLast4: verified.cardLast4,
                cardVerifiedAt: verified.cardVerifiedAt,
                paddleTransactionId: verified.transactionId,
                paddleSubscriptionId: verified.subscriptionId ?? subscriptionId,
                paddleCustomerId: verified.customerId ?? customerId,
              });
            } catch (err: unknown) {
              setError(
                err instanceof Error
                  ? err.message
                  : "Payment went through, but server verification failed. Please contact ventoryservice@gmail.com."
              );
            } finally {
              setVerifyingTxn(false);
            }
          },
          onClosed: () => {
            setSubmitting(false);
          },
          onError: (msg) => {
            setSubmitting(false);
            setVerifyingTxn(false);
            setError(msg);
          },
        },
      });
    } catch (err: unknown) {
      setSubmitting(false);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to open Paddle Checkout right now."
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] text-[#111322] flex flex-col overflow-x-hidden">
      {/* Top Bar */}
      <header className="w-full border-b border-[#E2E5F1] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 sm:gap-8">
          <BrandMark />
          <div className="hidden md:flex items-center gap-2 text-xs font-medium text-slate-500">
            <Lock className="w-3.5 h-3.5 text-[#059669]" aria-hidden="true" />
            <span>Paddle Secure Checkout · Unlock {currentPlan.name} Plan</span>
          </div>
          <div className="shrink-0 text-xs font-medium text-[#1E1B4B] truncate max-w-[140px] sm:max-w-[220px]">
            {fullName || email}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full min-w-0 mx-auto px-4 sm:px-6 py-8 sm:py-10 lg:py-12">
        <div className="mb-6">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#4338CA] hover:text-[#1E1B4B] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{backLabel}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-[#E2E5F1] bg-white">
          {/* Left Plan & Trial Summary */}
          <div className="lg:col-span-5 bg-[#1E1B4B] text-white p-6 sm:p-8 flex flex-col justify-between min-w-0">
            <div>
              <div className="text-xs font-semibold text-emerald-400 mb-2">
                {modelLabel} · {niche}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white mb-2">
                Activate {currentPlan.name} Plan Features
              </h1>
              <p className="text-xs sm:text-sm text-indigo-100/80 leading-relaxed mb-6">
                Your 3-day Free Trial includes full {currentPlan.name} tools with no credit card required. Complete checkout with Paddle whenever you are ready to keep access active after day 3 with a $0.00 trial start.
              </p>

              {/* Quick Plan Selector */}
              <div className="mb-6">
                <div className="text-[11px] font-semibold text-indigo-200 mb-2">
                  Selected Plan
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {SUBSCRIPTION_PLANS.map((plan) => {
                    const active = plan.id === selectedPlan;
                    return (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() => {
                          setError("");
                          onSelectPlan(plan.id);
                        }}
                        className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                          active
                            ? "bg-[#4338CA] border-indigo-300 text-white"
                            : "bg-indigo-950/50 border-indigo-900 text-indigo-200 hover:border-indigo-500"
                        }`}
                      >
                        <div className="text-xs font-bold">{plan.name}</div>
                        <div className="text-[11px] font-mono tabular-nums mt-0.5">
                          {plan.priceLabel}/mo
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-indigo-900 pt-5 space-y-2.5">
                <div className="text-xs font-semibold text-white mb-1">
                  Unlocked in {currentPlan.name}:
                </div>
                {currentPlan.features.map((feat) => (
                  <div
                    key={feat.label}
                    className="flex items-center justify-between gap-2 text-xs text-indigo-100"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                      <span className="truncate">{feat.label}</span>
                    </span>
                    <span className="font-mono text-[11px] text-emerald-300 shrink-0">
                      {feat.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-indigo-900 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-indigo-200">Due Today (3-Day Trial)</span>
                <span className="font-mono font-bold text-lg text-emerald-400">$0.00</span>
              </div>
              <div className="flex items-center justify-between text-indigo-200/80">
                <span>Then after 3 days</span>
                <span className="font-mono font-semibold text-white">
                  {currentPlan.priceLabel} / month
                </span>
              </div>
              {(existingCardLast4 || existingPaddleSubscriptionId) && (
                <div className="mt-3 pt-3 border-t border-indigo-900/70 space-y-2.5">
                  <div className="text-[11px] text-emerald-300 font-mono">
                    Billing active: {existingCardBrand || "Paddle"}
                    {existingCardLast4 ? ` •••• ${existingCardLast4}` : ""}
                  </div>
                  {onCancelSubscription && !confirmCancel && (
                    <button
                      type="button"
                      onClick={() => setConfirmCancel(true)}
                      className="w-full py-2 px-3 text-xs font-semibold text-red-200 bg-red-950/50 border border-red-400/40 rounded-lg hover:bg-red-900/60 transition-colors cursor-pointer"
                    >
                      Cancel Subscription &amp; Stop Billing
                    </button>
                  )}
                  {onCancelSubscription && confirmCancel && (
                    <div className="p-3 rounded-lg bg-red-950/70 border border-red-400/50 space-y-2">
                      <p className="text-[11px] text-red-100 leading-relaxed">
                        This cancels your subscription immediately, stops future monthly charges, and switches your workspace back to the Free Trial preview.
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={canceling}
                          onClick={async () => {
                            setCanceling(true);
                            setError("");
                            try {
                              if (existingPaddleSubscriptionId) {
                                await cancelPaddleSubscriptionOnServer(
                                  existingPaddleSubscriptionId
                                );
                              }
                              await onCancelSubscription();
                            } catch (err: unknown) {
                              setError(
                                err instanceof Error
                                  ? err.message
                                  : "Could not cancel subscription. Please retry."
                              );
                            } finally {
                              setCanceling(false);
                              setConfirmCancel(false);
                            }
                          }}
                          className="flex-1 py-1.5 px-3 text-[11px] font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md disabled:opacity-50 cursor-pointer"
                        >
                          {canceling ? "Canceling..." : "Confirm Cancel"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmCancel(false)}
                          className="py-1.5 px-3 text-[11px] font-medium text-indigo-200 hover:text-white cursor-pointer"
                        >
                          Keep Plan
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Paddle Checkout Section */}
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 min-w-0 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#1E1B4B]">
                    Payment &amp; Billing via Paddle
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Cancel anytime before day 3 with zero charge.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#EEF2FF] text-[#4338CA] text-xs font-semibold">
                  <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Merchant of Record</span>
                </span>
              </div>

              <div className="rounded-xl border border-[#E2E5F1] bg-[#F6F7FB] p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-display font-bold text-[#1E1B4B]">
                      {currentPlan.name} Monthly Subscription
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5">
                      {currentPlan.limitsSummary}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-display text-lg font-bold text-[#1E1B4B] tabular-nums">
                      $0.00 today
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                      then {currentPlan.priceLabel}/mo
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E2E5F1] grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#059669] shrink-0" aria-hidden="true" />
                    <span>Cards (Visa, Mastercard, Amex)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#059669] shrink-0" aria-hidden="true" />
                    <span>PayPal, Apple Pay &amp; Google Pay</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#059669] shrink-0" aria-hidden="true" />
                    <span>Automatic tax &amp; invoice receipts</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#059669] shrink-0" aria-hidden="true" />
                    <span>1-click cancel in billing desk</span>
                  </div>
                </div>

                <div className="text-[11px] font-mono text-slate-400">
                  Paddle Price ID: {PADDLE_PRICE_IDS[selectedPlan]}
                </div>
              </div>

              {serverReady === false && (
                <div
                  role="alert"
                  className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs font-medium text-amber-800"
                >
                  Server billing verification key (PADDLE_API_KEY) is not detected yet. Make sure you saved it in Settings &rarr; Secrets and applied changes.
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="p-3.5 bg-red-50 border border-red-200 rounded-lg text-xs font-medium text-red-700 leading-relaxed"
                >
                  {error}
                </div>
              )}

              <button
                type="button"
                onClick={() => void handleOpenPaddle()}
                disabled={submitting || verifyingTxn}
                className="w-full py-3.5 px-5 bg-[#059669] hover:bg-[#047857] text-white rounded-xl font-semibold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                <span>
                  {verifyingTxn
                    ? "Confirming Subscription with Paddle..."
                    : submitting
                    ? "Opening Paddle Checkout..."
                    : `Open Paddle Checkout (${currentPlan.name} · ${currentPlan.priceLabel}/mo after 3d)`}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>

              <p className="text-[11px] leading-relaxed text-slate-500">
                Subscription rules: You start with a 3-day $0.00 trial, followed by{" "}
                <strong className="text-[#1E1B4B]">{currentPlan.priceLabel}/month</strong>{" "}
                auto-renewal unless cancelled before the next billing cycle. Checkout and tax invoicing are handled by Paddle. By continuing you agree to the{" "}
                <button
                  type="button"
                  onClick={() => onOpenLegal("refund")}
                  className="font-semibold text-[#4338CA] hover:underline cursor-pointer"
                >
                  Refund &amp; Cancellation Policy
                </button>
                ,{" "}
                <button
                  type="button"
                  onClick={() => onOpenLegal("terms")}
                  className="font-semibold text-[#4338CA] hover:underline cursor-pointer"
                >
                  Terms of Service
                </button>
                , and{" "}
                <button
                  type="button"
                  onClick={() => onOpenLegal("disclaimer")}
                  className="font-semibold text-[#4338CA] hover:underline cursor-pointer"
                >
                  Market Information Disclaimer
                </button>
                .
              </p>

              <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={onUseFreeTrialOnly}
                  className="text-slate-600 hover:text-[#1E1B4B] font-medium underline text-left cursor-pointer"
                >
                  Continue 3-Day Free Trial (No Card Required)
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E2E5F1] flex items-start gap-2.5 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                All payment details are processed directly by Paddle inside their encrypted PCI-DSS checkout overlay. Ventory never sees or stores raw card numbers or CVC codes.
              </span>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter onOpenLegal={onOpenLegal} />
    </div>
  );
};
