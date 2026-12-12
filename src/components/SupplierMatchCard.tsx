import React from "react";
import {
  ArrowUpRight,
  Check,
  Clock,
  DollarSign,
  Lock,
  PackageCheck,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { SUBSCRIPTION_PLANS, getModelLabel } from "../data/marketData";
import type {
  BillingStatus,
  BusinessModelId,
  PlanId,
  SupplierMatchResult,
  TrendingProduct,
} from "../types/market";

interface SupplierMatchCardProps {
  planId: PlanId;
  hasPlanAccess: boolean;
  isTrialActive: boolean;
  businessModel: BusinessModelId;
  niche: string;
  product: TrendingProduct;
  supplierMatch: SupplierMatchResult;
  onUpgradePlan: (nextPlan: PlanId) => void;
  onOpenBilling: (targetPlan?: PlanId) => void;
}

export const SupplierMatchCard: React.FC<SupplierMatchCardProps> = ({
  planId,
  hasPlanAccess,
  isTrialActive,
  businessModel,
  niche,
  product,
  supplierMatch,
  onUpgradePlan,
  onOpenBilling,
}) => {
  const modelLabel = getModelLabel(businessModel);
  const isLocked = !hasPlanAccess || planId === "starter";
  const {
    primary,
    alternatives,
    sectionBadge,
    sectionTitle,
    sectionSubtitlePrefix,
    metricLabels,
  } = supplierMatch;
  const isStarter = planId === "starter";
  const isPremium = planId === "premium";
  const starterPrice =
    SUBSCRIPTION_PLANS.find((p) => p.id === "starter")?.priceLabel ?? "$9.99";
  const basicPrice =
    SUBSCRIPTION_PLANS.find((p) => p.id === "basic")?.priceLabel ?? "$24.99";
  const premiumPrice =
    SUBSCRIPTION_PLANS.find((p) => p.id === "premium")?.priceLabel ?? "$49.99";

  return (
    <section className="bg-white border border-[#E2E5F1] rounded-xl p-4 sm:p-6 lg:p-7 min-w-0 overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4 pb-5 border-b border-slate-100">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#059669] mb-1">
            <Truck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="break-words">{sectionBadge}</span>
          </div>
          <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#1E1B4B]">
            {sectionTitle}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 break-words">
            {sectionSubtitlePrefix}{" "}
            <strong className="text-[#1E1B4B]">{product.name}</strong> in{" "}
            <strong className="text-[#1E1B4B]">{niche}</strong>.
          </p>
        </div>

        <span
          className={`self-start inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold border shrink-0 ${
            isLocked
              ? "bg-amber-50 text-amber-800 border-amber-200"
              : "bg-emerald-50 text-[#059669] border-emerald-200"
          }`}
        >
          {!hasPlanAccess ? (
            <>
              <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Trial Ended · Card Required</span>
            </>
          ) : isStarter ? (
            <>
              <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Starter Plan · Upgrade for Match</span>
            </>
          ) : (
            <>
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {isPremium
                  ? isTrialActive
                    ? "Free Trial · Premium Unlocked"
                    : "Premium · Primary + 2 Backups"
                  : isTrialActive
                  ? "Free Trial · Basic Unlocked"
                  : "Basic · Top Match Unlocked"}
              </span>
            </>
          )}
        </span>
      </div>

      {isLocked ? (
        <div className="mt-5 rounded-xl border border-indigo-200 bg-[#F6F7FB] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-5">
          <div className="space-y-1.5 min-w-0 max-w-2xl">
            <div className="text-sm font-display font-bold text-[#1E1B4B]">
              {!hasPlanAccess
                ? `Enter Credit Card to Continue ${modelLabel} Partner & Profit Match`
                : `Unlock the Best ${modelLabel} Partner & Profit Match`}
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {!hasPlanAccess ? (
                <>
                  Your 3-day no-card Free Trial has ended. Add your credit card to activate{" "}
                  <strong className="text-[#1E1B4B]">Basic ({basicPrice}/mo)</strong> or{" "}
                  <strong className="text-[#1E1B4B]">Premium ({premiumPrice}/mo)</strong> and keep viewing the #1 vetted partner matched to{" "}
                  <strong className="text-[#1E1B4B]">{niche}</strong>.
                </>
              ) : (
                <>
                  Switch from Starter ({starterPrice}) to{" "}
                  <strong className="text-[#1E1B4B]">Basic ({basicPrice}/mo)</strong> in your Free Trial to reveal the #1 vetted partner matched to{" "}
                  <strong className="text-[#1E1B4B]">{niche}</strong> (such as Zendrop for dropshipping or top affiliate programs &amp; payout rates), or choose{" "}
                  <strong className="text-[#1E1B4B]">Premium ({premiumPrice}/mo)</strong> for backup partners.
                </>
              )}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                !hasPlanAccess ? onOpenBilling("basic") : onUpgradePlan("basic")
              }
              className="px-4 py-2.5 text-xs font-semibold text-white bg-[#4338CA] hover:bg-[#3730A3] rounded-lg transition-colors text-center cursor-pointer"
            >
              {!hasPlanAccess
                ? `Enter Card · Basic (${basicPrice})`
                : `Switch to Basic (${basicPrice})`}
            </button>
            <button
              type="button"
              onClick={() =>
                !hasPlanAccess ? onOpenBilling("premium") : onUpgradePlan("premium")
              }
              className="px-4 py-2.5 text-xs font-semibold text-[#1E1B4B] bg-white border border-[#E2E5F1] hover:border-[#4338CA] rounded-lg transition-colors text-center cursor-pointer"
            >
              {!hasPlanAccess
                ? `Enter Card · Premium (${premiumPrice})`
                : `Switch to Premium (${premiumPrice})`}
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-5 space-y-5">
          {/* Primary #1 Matched Partner */}
          <div className="rounded-xl border-2 border-[#4338CA] bg-[#F6F7FB] p-4 sm:p-5 lg:p-6 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="px-2 py-0.5 text-[11px] font-mono font-semibold bg-[#1E1B4B] text-white rounded">
                    #1 BEST MATCH · {modelLabel.toUpperCase()}
                  </span>
                  <span className="text-xs font-mono text-slate-500">
                    {primary.region}
                  </span>
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#1E1B4B] break-words">
                  {primary.name}
                </h3>
                <p className="text-xs font-medium text-[#4338CA] mt-0.5 break-words">
                  {primary.tagline}
                </p>
              </div>

              <a
                href={primary.websiteUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-lg transition-colors shrink-0"
              >
                <span>Open {primary.name}</span>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed mt-4 break-words">
              {primary.matchReason}
            </p>

            {/* 4-Card Responsive Metric Grid (prevents any badge/button collision on mobile) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 mt-4 pt-4 border-t border-[#E2E5F1]">
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-3.5 py-2.5 min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] text-[#059669] font-semibold mb-0.5">
                  <DollarSign className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>Estimated Profit</span>
                </div>
                <div className="text-xs font-mono font-bold text-[#059669] break-words">
                  {primary.estimatedProfitNote}
                </div>
              </div>
              <div className="bg-white border border-[#E2E5F1] rounded-lg px-3.5 py-2.5 min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mb-0.5">
                  <Clock className="w-3 h-3 text-[#4338CA] shrink-0" aria-hidden="true" />
                  <span>{metricLabels.speed}</span>
                </div>
                <div className="text-xs font-semibold text-[#1E1B4B] break-words">
                  {primary.dispatchSpeed}
                </div>
              </div>
              <div className="bg-white border border-[#E2E5F1] rounded-lg px-3.5 py-2.5 min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mb-0.5">
                  <PackageCheck className="w-3 h-3 text-[#4338CA] shrink-0" aria-hidden="true" />
                  <span>{metricLabels.moq}</span>
                </div>
                <div className="text-xs font-semibold text-[#1E1B4B] break-words">
                  {primary.moq}
                </div>
              </div>
              <div className="bg-white border border-[#E2E5F1] rounded-lg px-3.5 py-2.5 min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mb-0.5">
                  <Truck className="w-3 h-3 text-[#059669] shrink-0" aria-hidden="true" />
                  <span>{metricLabels.integration}</span>
                </div>
                <div className="text-xs font-semibold text-[#1E1B4B] break-words">
                  {primary.fulfillmentType}
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <ul className="flex flex-col sm:flex-row sm:flex-wrap gap-x-5 gap-y-1.5 min-w-0">
                {primary.highlights.map((item) => (
                  <li
                    key={item}
                    className="inline-flex items-start gap-1.5 text-xs text-slate-700"
                  >
                    <Check
                      className="w-3.5 h-3.5 text-[#059669] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <span className="text-[11px] font-mono text-slate-500 break-words">
                {primary.estimatedUnitCostNote}
              </span>
            </div>
          </div>

          {/* Backup Partners: Full access on Premium, upgrade prompt on Basic */}
          {isPremium ? (
            <div>
              <div className="text-xs font-semibold text-[#1E1B4B] mb-2.5">
                Backup &amp; Scale Partners (Premium Multi-Channel Coverage)
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {alternatives.map((alt) => (
                  <div
                    key={alt.id}
                    className="border border-[#E2E5F1] rounded-xl p-4 bg-white flex flex-col justify-between gap-3 min-w-0"
                  >
                    <div className="min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="font-display text-sm font-bold text-[#1E1B4B] break-words">
                            {alt.name}
                          </div>
                          <div className="text-[11px] text-[#4338CA] font-medium break-words">
                            {alt.tagline}
                          </div>
                        </div>
                        <a
                          href={alt.websiteUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#4338CA] hover:text-[#1E1B4B] shrink-0"
                        >
                          <span>Visit</span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      </div>
                      <p className="text-xs text-slate-600 mt-2 leading-relaxed break-words">
                        {alt.matchReason}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-[11px] font-mono">
                      <span className="text-slate-500">{alt.dispatchSpeed}</span>
                      <span className="text-[#059669] font-semibold break-words">
                        {alt.estimatedProfitNote}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 bg-[#EEF2FF] border border-indigo-200 rounded-lg">
              <p className="text-xs text-[#1E1B4B] break-words">
                <strong>Want 2 verified backup partners</strong> ({alternatives.map((a) => a.name).join(" & ")}) with side-by-side profit comparisons?
              </p>
              <button
                type="button"
                onClick={() => onUpgradePlan("premium")}
                className="w-full sm:w-auto px-3.5 py-2 text-xs font-semibold text-white bg-[#1E1B4B] hover:bg-[#4338CA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer text-center"
              >
                Unlock on Premium ({premiumPrice})
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
