import React from "react";
import { ArrowLeft, ArrowRight, Check, ShieldCheck } from "lucide-react";
import { LEGAL_DOCUMENTS, LEGAL_DOC_ORDER, type LegalDocId } from "../data/legalDocs";
import { SUBSCRIPTION_PLANS } from "../data/marketData";
import type { PlanId } from "../types/market";
import { BrandMark } from "./BrandMark";
import { SiteFooter } from "./SiteFooter";

export type PublicRoute =
  | "pricing"
  | "terms"
  | "privacy"
  | "refunds"
  | "disclaimer"
  | "acceptable_use"
  | "contact";

interface PublicInfoPageProps {
  route: PublicRoute;
  selectedPlan: PlanId;
  isSignedIn: boolean;
  onSelectPlan: (planId: PlanId) => void;
  onNavigate: (path: string) => void;
}

const ROUTE_TO_DOC: Record<Exclude<PublicRoute, "pricing">, LegalDocId> = {
  terms: "terms",
  privacy: "privacy",
  refunds: "refund",
  disclaimer: "disclaimer",
  acceptable_use: "acceptable_use",
  contact: "contact",
};

export const PublicInfoPage: React.FC<PublicInfoPageProps> = ({
  route,
  selectedPlan,
  isSignedIn,
  onSelectPlan,
  onNavigate,
}) => {
  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  const renderPricingContent = () => (
    <div className="space-y-10">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold text-[#4338CA] mb-2">
          Ventory Market Intelligence · Transparent Subscription Plans
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1E1B4B] mb-3">
          Ventory Pricing &amp; Plan Deliverables
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          Ventory is a commercial market intelligence SaaS web application providing real-time product velocity analytics, AI market trend briefs, unit-economics profit calculators, supplier/partner matching, and Shopify catalog sync. Every plan includes a 3-day free trial (no credit card required).
        </p>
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
                  <h2 className="font-display text-xl font-bold tracking-tight">
                    {plan.name}
                  </h2>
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
                    onNavigate("/");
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

      <div className="bg-white border border-[#E2E5F1] rounded-xl p-5 sm:p-6 text-xs text-slate-600 leading-relaxed space-y-2">
        <p className="font-semibold text-[#1E1B4B]">
          Subscription &amp; Billing Summary
        </p>
        <p>
          All paid subscriptions begin with a 3-day free trial ($0.00 due today) and automatically renew monthly at the selected plan rate ($9.99/mo Starter, $24.99/mo Basic, or $49.99/mo Premium) unless canceled prior to renewal.
        </p>
        <p>
          Review our{" "}
          <a
            href="/terms"
            onClick={(e) => handleLinkClick(e, "/terms")}
            className="font-semibold text-[#4338CA] hover:underline"
          >
            Terms of Service
          </a>
          ,{" "}
          <a
            href="/privacy"
            onClick={(e) => handleLinkClick(e, "/privacy")}
            className="font-semibold text-[#4338CA] hover:underline"
          >
            Privacy Policy
          </a>
          , and{" "}
          <a
            href="/refunds"
            onClick={(e) => handleLinkClick(e, "/refunds")}
            className="font-semibold text-[#4338CA] hover:underline"
          >
            Refund &amp; Cancellation Policy
          </a>
          , or email{" "}
          <a
            href="mailto:ventoryservice@gmail.com"
            className="font-semibold text-[#4338CA] hover:underline"
          >
            ventoryservice@gmail.com
          </a>
          .
        </p>
      </div>
    </div>
  );

  const renderLegalContent = (docId: LegalDocId) => {
    const doc = LEGAL_DOCUMENTS[docId];
    const docPaths: Record<LegalDocId, string> = {
      terms: "/terms",
      privacy: "/privacy",
      disclaimer: "/disclaimer",
      refund: "/refunds",
      acceptable_use: "/acceptable-use",
      contact: "/contact",
    };

    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white border border-[#E2E5F1] rounded-2xl p-5 sm:p-8 space-y-6">
          <div className="border-b border-[#E2E5F1] pb-5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#4338CA]">
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Ventory Legal &amp; Compliance Documentation</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1E1B4B]">
              {doc.title}
            </h1>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-1">
              <span>{doc.purpose}</span>
              <span className="font-mono text-[11px]">
                Last Updated: {doc.lastUpdated}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pb-2">
            {LEGAL_DOC_ORDER.map((id) => {
              const item = LEGAL_DOCUMENTS[id];
              const active = id === docId;
              const targetPath = docPaths[id];
              return (
                <a
                  key={id}
                  href={targetPath}
                  onClick={(e) => handleLinkClick(e, targetPath)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                    active
                      ? "bg-[#1E1B4B] text-white"
                      : "bg-[#F6F7FB] text-slate-600 hover:bg-[#EEF2FF] hover:text-[#4338CA]"
                  }`}
                >
                  {item.tabLabel}
                </a>
              );
            })}
          </div>

          <div className="space-y-6">
            {doc.sections.map((section) => (
              <section key={section.heading} className="space-y-2">
                <h2 className="font-display text-base sm:text-lg font-bold text-[#1E1B4B]">
                  {section.heading}
                </h2>
                {section.body.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className="text-xs sm:text-sm text-slate-600 leading-relaxed"
                  >
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] text-[#111322] flex flex-col overflow-x-hidden">
      <header className="w-full border-b border-[#E2E5F1] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, "/")}
            className="shrink-0"
          >
            <BrandMark />
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-xs font-semibold"
          >
            <a
              href="/pricing"
              onClick={(e) => handleLinkClick(e, "/pricing")}
              className={
                route === "pricing"
                  ? "text-[#4338CA]"
                  : "text-slate-600 hover:text-[#1E1B4B]"
              }
            >
              Pricing
            </a>
            <a
              href="/terms"
              onClick={(e) => handleLinkClick(e, "/terms")}
              className={
                route === "terms"
                  ? "text-[#4338CA]"
                  : "text-slate-600 hover:text-[#1E1B4B]"
              }
            >
              Terms of Service
            </a>
            <a
              href="/privacy"
              onClick={(e) => handleLinkClick(e, "/privacy")}
              className={
                route === "privacy"
                  ? "text-[#4338CA]"
                  : "text-slate-600 hover:text-[#1E1B4B]"
              }
            >
              Privacy Policy
            </a>
            <a
              href="/refunds"
              onClick={(e) => handleLinkClick(e, "/refunds")}
              className={
                route === "refunds"
                  ? "text-[#4338CA]"
                  : "text-slate-600 hover:text-[#1E1B4B]"
              }
            >
              Refund Policy
            </a>
          </nav>

          <a
            href="/"
            onClick={(e) => handleLinkClick(e, "/")}
            className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs font-semibold text-white bg-[#4338CA] hover:bg-[#3730A3] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isSignedIn ? "Back to Dashboard" : "Get Started"}</span>
          </a>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full min-w-0 mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {route === "pricing"
          ? renderPricingContent()
          : renderLegalContent(ROUTE_TO_DOC[route])}
      </main>

      <SiteFooter
        onOpenLegal={(docId) => {
          const map: Record<LegalDocId, string> = {
            terms: "/terms",
            privacy: "/privacy",
            disclaimer: "/disclaimer",
            refund: "/refunds",
            acceptable_use: "/acceptable-use",
            contact: "/contact",
          };
          onNavigate(map[docId]);
        }}
        onNavigate={onNavigate}
      />
    </div>
  );
};
