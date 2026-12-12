import React from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { SUBSCRIPTION_PLANS, getModelLabel } from "../data/marketData";
import type { BusinessModelId, PlanId } from "../types/market";
import { BrandMark } from "./BrandMark";
import { SiteFooter } from "./SiteFooter";
import type { LegalDocId } from "../data/legalDocs";

interface StepSubscriptionProps {
  email: string;
  fullName: string;
  businessModel: BusinessModelId;
  niche: string;
  selectedPlan: PlanId;
  onSelectPlan: (planId: PlanId) => void;
  onBack: () => void;
  onStartTrial: () => void;
  onProceedWithCard: () => void;
  onOpenLegal: (docId: LegalDocId) => void;
}

export const StepSubscription: React.FC<StepSubscriptionProps> = ({
  email,
  fullName,
  businessModel,
  niche,
  selectedPlan,
  onSelectPlan,
  onBack,
  onStartTrial,
  onProceedWithCard,
  onOpenLegal,
}) => {
  const modelLabel = getModelLabel(businessModel);
  const currentPlan =
    SUBSCRIPTION_PLANS.find((p) => p.id === selectedPlan) ?? SUBSCRIPTION_PLANS[1];

  return (
    <div className="min-h-screen bg-[#F6F7FB] text-[#111322] flex flex-col pb-36 sm:pb-28 overflow-x-hidden">
      {/* 3-Zone Top Bar */}
      <header className="w-full border-b border-[#E2E5F1] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 sm:gap-8">
          <BrandMark />
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-500">
            <span>01. Business Model &amp; Niche</span>
            <span className="text-slate-300" aria-hidden="true">/</span>
            <button
              type="button"
              onClick={onBack}
              className="hover:text-[#1E1B4B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              02. Google Sign Up
            </button>
            <span className="text-slate-300" aria-hidden="true">/</span>
            <span className="text-[#4338CA] font-semibold whitespace-nowrap shrink-0">
              03. 3-Day Free Trial
            </span>
            <span className="text-slate-300" aria-hidden="true">/</span>
            <span className="whitespace-nowrap shrink-0">04. Live Market</span>
          </nav>
          <div className="shrink-0 text-xs font-medium text-[#1E1B4B] truncate max-w-[130px] sm:max-w-[200px]">
            {fullName || email}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full min-w-0 mx-auto px-4 sm:px-6 py-8 sm:py-10 lg:py-14">
        {/* Required Headline Sentence at Top of Subscription Page */}
        <div className="max-w-3xl mb-10">
          <div className="text-xs font-semibold text-[#4338CA] mb-2">
            Choose Your Plan · Cancel Anytime
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1E1B4B] text-balance mb-3">
            No Credit Card For Now 3 Days Free Trial
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Calibrated for <strong className="text-[#1E1B4B]">{modelLabel}</strong> in{" "}
            <strong className="text-[#1E1B4B]">{niche}</strong>. Start your 3-Day Free Trial with <strong className="text-[#1E1B4B]">all {currentPlan.name} features unlocked</strong> and zero credit card required—or add a card now for seamless renewal after day 3.
          </p>
        </div>

        {/* 3 Plans Grid: Starter $9.99, Basic $24.99, Premium $49.99 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {SUBSCRIPTION_PLANS.map((plan) => {
            const isSelected = selectedPlan === plan.id;
            return (
              <div
                key={plan.id}
                onClick={() => onSelectPlan(plan.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectPlan(plan.id);
                  }
                }}
                className={`rounded-xl border p-5 sm:p-7 flex flex-col justify-between min-w-0 transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338CA] ${
                  isSelected
                    ? "bg-[#1E1B4B] text-white border-[#1E1B4B]"
                    : "bg-white text-[#111322] border-[#E2E5F1] hover:border-[#4338CA]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <h2 className="font-display text-xl font-bold tracking-tight">
                      {plan.name}
                    </h2>
                    {plan.highlighted && (
                      <span
                        className={`text-xs font-semibold ${
                          isSelected ? "text-emerald-400" : "text-[#4338CA]"
                        }`}
                      >
                        Most Selected
                      </span>
                    )}
                  </div>

                  <p
                    className={`text-xs leading-relaxed mb-6 ${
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
                      className={`text-sm ${
                        isSelected ? "text-indigo-200" : "text-slate-500"
                      }`}
                    >
                      / month after 3-day trial
                    </span>
                  </div>
                  <p
                    className={`text-xs font-mono tabular-nums mb-6 ${
                      isSelected ? "text-indigo-200" : "text-slate-500"
                    }`}
                  >
                    {plan.limitsSummary}
                  </p>

                  <div
                    className={`border-t pt-5 space-y-3 ${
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

                <div className="mt-8 pt-4">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectPlan(plan.id);
                    }}
                    className={`w-full py-2.5 px-4 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[#4338CA] text-white hover:bg-[#3730A3]"
                        : "bg-[#EEF2FF] text-[#4338CA] hover:bg-indigo-100"
                    }`}
                  >
                    {isSelected ? `Selected: ${plan.name}` : `Choose ${plan.name}`}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Back Link */}
        <div className="mt-8">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-[#1E1B4B] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{email ? "Back to business model & niche" : "Back to account sign up"}</span>
          </button>
        </div>
      </main>

      <SiteFooter onOpenLegal={onOpenLegal} className="mt-8" />

      {/* Right Bottom Corner Primary CTA Bar */}
      <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-6 z-30 flex flex-col sm:flex-row items-end sm:items-center gap-2 sm:gap-3 max-w-[calc(100vw-2rem)]">
        <div className="hidden lg:block bg-white/95 backdrop-blur border border-[#E2E5F1] rounded-lg px-3.5 py-2 text-xs text-slate-600">
          <span>Selected: </span>
          <strong className="text-[#1E1B4B]">{currentPlan.name}</strong>
          <span className="mx-1.5" aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-[#4338CA] font-medium">
            {currentPlan.priceLabel}/mo
          </span>
        </div>
        <button
          type="button"
          onClick={onStartTrial}
          className="px-4 py-3 sm:px-6 sm:py-3.5 text-xs sm:text-sm font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-xl shadow-lg transition-all duration-150 flex items-center justify-center gap-2 sm:gap-2.5 max-w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#059669]"
        >
          <span>Start 3-Day Free Trial ({currentPlan.name} · No Card)</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onProceedWithCard}
          className="px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm font-semibold text-[#1E1B4B] bg-white hover:bg-[#F6F7FB] border border-[#CBD2E6] rounded-xl shadow-md transition-all duration-150 flex items-center justify-center gap-2 max-w-full cursor-pointer"
        >
          <span>Add Card Now (Optional)</span>
        </button>
      </div>
    </div>
  );
};
