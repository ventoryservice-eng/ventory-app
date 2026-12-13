import React, { useEffect, useState } from "react";
import { signInWithPopup, signInWithRedirect, type User } from "firebase/auth";
import { ArrowRight, Check, Search } from "lucide-react";
import { BUSINESS_MODELS, SUBSCRIPTION_PLANS } from "../data/marketData";
import { auth, googleProvider } from "../firebase";
import {
  canUseRedirectAuth,
  formatAuthErrorMessage,
  savePendingGoogleAuth,
  shouldFallbackToRedirect,
} from "../services/authHelpers";
import type { BusinessModelId, PlanId } from "../types/market";
import { BrandMark } from "./BrandMark";
import { SiteFooter } from "./SiteFooter";
import type { LegalDocId } from "../data/legalDocs";

interface StepBusinessAndNicheProps {
  selectedModel: BusinessModelId | null;
  selectedNiche: string;
  selectedPlan: PlanId;
  initialSignInError?: string;
  onSelectModel: (modelId: BusinessModelId) => void;
  onSelectPlan: (planId: PlanId) => void;
  onSelectNicheAndProceed: (modelId: BusinessModelId, niche: string) => void;
  onExistingUserSignIn: (user: User) => Promise<void>;
  onOpenLegal: (docId: LegalDocId) => void;
  onNavigate: (path: string) => void;
}

export const StepBusinessAndNiche: React.FC<StepBusinessAndNicheProps> = ({
  selectedModel,
  selectedNiche,
  selectedPlan,
  initialSignInError = "",
  onSelectModel,
  onSelectPlan,
  onSelectNicheAndProceed,
  onExistingUserSignIn,
  onOpenLegal,
  onNavigate,
}) => {
  const [customNiche, setCustomNiche] = useState("");
  const [signingIn, setSigningIn] = useState(false);
  const [signInError, setSignInError] = useState(initialSignInError);
  const activeModel = BUSINESS_MODELS.find((m) => m.id === selectedModel) ?? null;

  useEffect(() => {
    if (initialSignInError) {
      setSignInError(initialSignInError);
    }
  }, [initialSignInError]);

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedModel || !customNiche.trim()) return;
    onSelectNicheAndProceed(selectedModel, customNiche.trim());
  };

  const launchRedirectLogin = async () => {
    savePendingGoogleAuth({
      mode: "login",
      businessModel: selectedModel ?? undefined,
      niche: selectedNiche || undefined,
      planId: selectedPlan,
    });
    await signInWithRedirect(auth, googleProvider);
  };

  const handleGoogleLogin = async () => {
    setSigningIn(true);
    setSignInError("");
    try {
      const result = await signInWithPopup(auth, googleProvider);
      await onExistingUserSignIn(result.user);
    } catch (err: unknown) {
      if (shouldFallbackToRedirect(err)) {
        try {
          await launchRedirectLogin();
          return;
        } catch (redirectErr: unknown) {
          setSignInError(formatAuthErrorMessage(redirectErr));
          return;
        }
      }
      setSignInError(formatAuthErrorMessage(err));
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] text-[#111322] flex flex-col overflow-x-hidden">
      {/* 3-Zone Top Bar */}
      <header className="w-full border-b border-[#E2E5F1] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 sm:gap-8">
          <BrandMark />
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600"
          >
            <a
              href="/pricing"
              onClick={(e) => {
                e.preventDefault();
                onNavigate("/pricing");
              }}
              className="hover:text-[#4338CA] transition-colors whitespace-nowrap shrink-0"
            >
              Pricing
            </a>
            <a
              href="/terms"
              onClick={(e) => {
                e.preventDefault();
                onNavigate("/terms");
              }}
              className="hover:text-[#4338CA] transition-colors whitespace-nowrap shrink-0"
            >
              Terms of Service
            </a>
            <a
              href="/privacy"
              onClick={(e) => {
                e.preventDefault();
                onNavigate("/privacy");
              }}
              className="hover:text-[#4338CA] transition-colors whitespace-nowrap shrink-0"
            >
              Privacy Policy
            </a>
            <a
              href="/refunds"
              onClick={(e) => {
                e.preventDefault();
                onNavigate("/refunds");
              }}
              className="hover:text-[#4338CA] transition-colors whitespace-nowrap shrink-0"
            >
              Refund Policy
            </a>
          </nav>
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <a
              href="/pricing"
              onClick={(e) => {
                e.preventDefault();
                onNavigate("/pricing");
              }}
              className="md:hidden text-xs font-semibold text-[#1E1B4B] hover:text-[#4338CA] transition-colors whitespace-nowrap shrink-0"
            >
              Pricing
            </a>
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={signingIn}
              className="px-3 sm:px-4 py-2 text-xs font-semibold text-white bg-[#4338CA] rounded-lg hover:bg-[#3730A3] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="sm:hidden">{signingIn ? "Signing In..." : "Sign In"}</span>
              <span className="hidden sm:inline">
                {signingIn ? "Signing In..." : "Sign In with Google"}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full min-w-0 mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-16">
        {signInError && (
          <div
            role="alert"
            className="mb-6 p-3.5 bg-red-50 border border-red-200 rounded-lg text-xs font-medium text-red-700 space-y-2"
          >
            <p>{signInError}</p>
            {canUseRedirectAuth() && (
              <button
                type="button"
                onClick={() => {
                  setSigningIn(true);
                  void launchRedirectLogin().catch((e: unknown) => {
                    setSignInError(formatAuthErrorMessage(e));
                    setSigningIn(false);
                  });
                }}
                className="inline-block font-semibold text-[#4338CA] underline hover:text-[#3730A3] cursor-pointer"
              >
                Try full-page Google sign-in instead →
              </button>
            )}
          </div>
        )}

        {/* Hero Headline */}
        <div className="max-w-3xl mb-12">
          <p className="text-xs font-semibold text-[#4338CA] mb-3">
            Live Market Intelligence · Real-Time Demand &amp; Margin Modeling
          </p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight text-[#1E1B4B] leading-[1.12] text-balance mb-4">
            Select your business model to calibrate live market trends
          </h1>
          <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
            Choose one of the five operating models below, then pick your target niche to unlock real-time product velocity, AI trend briefs, and unit-level profit modeling.
          </p>
        </div>

        {/* 5 Business Models Grid */}
        <section aria-labelledby="models-heading" className="mb-12">
          <div className="flex items-baseline justify-between mb-4">
            <h2 id="models-heading" className="font-display text-base font-bold text-[#1E1B4B]">
              01. Choose a Business Model
            </h2>
            <span className="text-xs text-slate-500 font-mono tabular-nums">5 models available</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {BUSINESS_MODELS.map((model, idx) => {
              const isSelected = selectedModel === model.id;
              return (
                <button
                  key={model.id}
                  type="button"
                  onClick={() => onSelectModel(model.id)}
                  className={`text-left p-5 rounded-xl border transition-all duration-150 flex flex-col justify-between min-h-[214px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338CA] ${
                    isSelected
                      ? "bg-[#1E1B4B] text-white border-[#1E1B4B]"
                      : "bg-white text-[#111322] border-[#E2E5F1] hover:border-[#4338CA]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span
                        className={`text-xs font-mono tabular-nums ${
                          isSelected ? "text-indigo-200" : "text-[#4338CA]"
                        }`}
                      >
                        0{idx + 1}
                      </span>
                      {isSelected && (
                        <Check className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                      )}
                    </div>
                    <h3 className="font-display text-lg font-bold tracking-tight mb-2">
                      {model.name}
                    </h3>
                    <p
                      className={`text-xs leading-relaxed ${
                        isSelected ? "text-indigo-100/80" : "text-slate-600"
                      }`}
                    >
                      {model.subtitle}
                    </p>
                  </div>

                  <div
                    className={`mt-5 pt-3 border-t text-xs space-y-1 ${
                      isSelected ? "border-indigo-900 text-indigo-100" : "border-slate-100 text-slate-500"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span>Margin</span>
                      <span className="font-mono tabular-nums font-medium">
                        {model.avgMarginRange}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span>Launch</span>
                      <span className="font-mono tabular-nums font-medium">
                        {model.startupSpeed}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
          <p className="mt-4 text-xs font-medium text-slate-500 text-right">
            More coming soon
          </p>
        </section>

        {/* Step 1B: Niche Selection */}
        <section
          aria-labelledby="niche-heading"
          className={`transition-opacity duration-200 ${
            activeModel ? "opacity-100" : "opacity-65"
          }`}
        >
          <div className="border-t border-[#E2E5F1] pt-10">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-5">
              <div>
                <h2 id="niche-heading" className="font-display text-base font-bold text-[#1E1B4B]">
                  02. Select a Niche {activeModel ? `for ${activeModel.name}` : ""}
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  {activeModel
                    ? "Click any niche below or enter your own market vertical to continue to Google sign up."
                    : "Select one of the five business models above first to reveal curated niches."}
                </p>
              </div>
              {activeModel && (
                <span className="text-xs font-medium text-[#4338CA] break-words">
                  Focus: {activeModel.revenueFocus}
                </span>
              )}
            </div>

            {activeModel ? (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {activeModel.recommendedNiches.map((niche) => {
                    const isNicheSelected = selectedNiche === niche;
                    return (
                      <button
                        key={niche}
                        type="button"
                        onClick={() => onSelectNicheAndProceed(activeModel.id, niche)}
                        className={`group flex items-center justify-between gap-4 px-5 py-4 rounded-xl border text-left transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338CA] ${
                          isNicheSelected
                            ? "bg-[#4338CA] text-white border-[#4338CA]"
                            : "bg-white text-[#111322] border-[#E2E5F1] hover:border-[#4338CA]"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-display text-sm font-bold truncate">
                            {niche}
                          </div>
                          <div
                            className={`text-xs mt-0.5 ${
                              isNicheSelected ? "text-indigo-100" : "text-slate-500"
                            }`}
                          >
                            {activeModel.name} · Live market feed ready
                          </div>
                        </div>
                        <ArrowRight
                          className={`w-4 h-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 ${
                            isNicheSelected ? "text-white" : "text-slate-400 group-hover:text-[#4338CA]"
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>

                {/* Custom Niche Input */}
                <form
                  onSubmit={handleCustomSubmit}
                  className="bg-white border border-[#E2E5F1] rounded-xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
                >
                  <div className="relative flex-1">
                    <Search
                      className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      maxLength={120}
                      value={customNiche}
                      onChange={(e) => setCustomNiche(e.target.value)}
                      placeholder={`Or enter a custom ${activeModel.name} niche (e.g., Travel Spray Bottles, Smart Pet Feeders)...`}
                      className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F6F7FB] border border-[#E2E5F1] rounded-lg text-[#111322] placeholder:text-slate-400 focus:outline-none focus:border-[#4338CA] focus:bg-white transition-colors"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={!customNiche.trim()}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[#4338CA] rounded-lg hover:bg-[#3730A3] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Continue with Niche</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </form>
              </div>
            ) : (
              <div className="bg-white border border-dashed border-[#CBD2E6] rounded-xl p-8 text-center">
                <p className="text-sm text-slate-500">
                  Select a business model card above (for example, <strong className="text-[#1E1B4B]">Dropshipping</strong>) to see top-performing niches.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Public Pricing Section (Visible Before Sign-In for Full Transparency) */}
        <section id="pricing" aria-labelledby="public-pricing-heading" className="mt-14 pt-10 border-t border-[#E2E5F1]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold text-[#4338CA] mb-2">
                Transparent Monthly Plans · 3-Day Free Trial
              </p>
              <h2 id="public-pricing-heading" className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1E1B4B]">
                Pricing Plans
              </h2>
              <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
                Every Ventory plan starts with a 3-day free trial (no credit card required). Upgrade or cancel anytime under our{" "}
                <button
                  type="button"
                  onClick={() => onOpenLegal("refund")}
                  className="font-semibold text-[#4338CA] hover:underline cursor-pointer"
                >
                  Refund &amp; Cancellation Policy
                </button>
                .
              </p>
            </div>
            <span className="text-xs font-mono text-slate-500 shrink-0">
              USD · Cancel anytime
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {SUBSCRIPTION_PLANS.map((plan) => {
              const isSelected = selectedPlan === plan.id;
              return (
                <div
                  key={plan.id}
                  className={`rounded-xl border p-5 sm:p-7 flex flex-col justify-between min-w-0 transition-all duration-150 ${
                    isSelected
                      ? "bg-[#1E1B4B] text-white border-[#1E1B4B]"
                      : "bg-white text-[#111322] border-[#E2E5F1]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <h3 className="font-display text-xl font-bold tracking-tight">
                        {plan.name}
                      </h3>
                      {plan.highlighted && (
                        <span
                          className={`text-xs font-semibold ${
                            isSelected ? "text-emerald-400" : "text-[#4338CA]"
                          }`}
                        >
                          Most Popular
                        </span>
                      )}
                    </div>

                    <p
                      className={`text-xs leading-relaxed mb-5 ${
                        isSelected ? "text-indigo-100/80" : "text-slate-500"
                      }`}
                    >
                      {plan.audience}
                    </p>

                    <div className="flex items-baseline gap-1.5 mb-2">
                      <span className="font-display text-4xl font-bold tracking-tight tabular-nums">
                        {plan.priceLabel}
                      </span>
                      <span
                        className={`text-xs ${
                          isSelected ? "text-indigo-200" : "text-slate-500"
                        }`}
                      >
                        / month after 3-day free trial
                      </span>
                    </div>

                    <p
                      className={`text-xs font-mono tabular-nums mb-5 ${
                        isSelected ? "text-indigo-200" : "text-slate-500"
                      }`}
                    >
                      {plan.limitsSummary}
                    </p>

                    <div
                      className={`border-t pt-4 space-y-2.5 ${
                        isSelected ? "border-indigo-900" : "border-slate-100"
                      }`}
                    >
                      {plan.features.map((feat) => (
                        <div
                          key={feat.label}
                          className="flex items-center justify-between gap-3 text-xs"
                        >
                          <span
                            className={`flex items-center gap-2 ${
                              isSelected ? "text-indigo-100" : "text-slate-600"
                            }`}
                          >
                            <Check
                              className={`w-3.5 h-3.5 shrink-0 ${
                                isSelected ? "text-emerald-400" : "text-[#4338CA]"
                              }`}
                              aria-hidden="true"
                            />
                            <span>{feat.label}</span>
                          </span>
                          <span
                            className={`font-mono tabular-nums font-medium text-right ${
                              isSelected ? "text-white" : "text-[#1E1B4B]"
                            }`}
                          >
                            {feat.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-7 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectPlan(plan.id);
                        if (!selectedModel) {
                          onSelectModel("dropshipping");
                        }
                        document
                          .getElementById("models-heading")
                          ?.scrollIntoView({ behavior: "smooth", block: "start" });
                      }}
                      className={`w-full py-2.5 px-4 text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-2 ${
                        isSelected
                          ? "bg-[#059669] text-white hover:bg-[#047857]"
                          : "bg-[#EEF2FF] text-[#4338CA] hover:bg-indigo-100"
                      }`}
                    >
                      <span>Start 3-Day Free Trial ({plan.name})</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="mt-5 text-xs text-slate-500 leading-relaxed">
            Payments and billing subscriptions are governed by our{" "}
            <a
              href="/terms"
              onClick={(e) => {
                e.preventDefault();
                onNavigate("/terms");
              }}
              className="font-semibold text-[#4338CA] hover:underline"
            >
              Terms of Service
            </a>
            ,{" "}
            <a
              href="/privacy"
              onClick={(e) => {
                e.preventDefault();
                onNavigate("/privacy");
              }}
              className="font-semibold text-[#4338CA] hover:underline"
            >
              Privacy Policy
            </a>
            , and{" "}
            <a
              href="/refunds"
              onClick={(e) => {
                e.preventDefault();
                onNavigate("/refunds");
              }}
              className="font-semibold text-[#4338CA] hover:underline"
            >
              Refund &amp; Cancellation Policy
            </a>
            . Support inquiries:{" "}
            <a
              href="mailto:ventoryservice@gmail.com"
              className="font-semibold text-[#4338CA] hover:underline"
            >
              ventoryservice@gmail.com
            </a>
            .
          </p>
        </section>
      </main>
      <SiteFooter onOpenLegal={onOpenLegal} onNavigate={onNavigate} />
    </div>
  );
};
