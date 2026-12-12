import React, { useEffect, useState } from "react";
import { CreditCard, Lock, RefreshCw, Send } from "lucide-react";
import type { AIAnalysisResult, BusinessModelId, TrendingProduct } from "../types/market";

interface AITrendsPanelProps {
  businessModel: BusinessModelId;
  niche: string;
  product: TrendingProduct;
  analysis: AIAnalysisResult | null;
  loading: boolean;
  error: string | null;
  retryAfterSeconds?: number;
  hasPaidPlan: boolean;
  chosenPlanName: string;
  onRefresh: () => void;
  onOpenBilling: () => void;
}

export const AITrendsPanel: React.FC<AITrendsPanelProps> = ({
  businessModel,
  niche,
  product,
  analysis,
  loading,
  error,
  retryAfterSeconds = 0,
  hasPaidPlan,
  chosenPlanName,
  onRefresh,
  onOpenBilling,
}) => {
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const [askError, setAskError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(retryAfterSeconds);

  useEffect(() => {
    setCountdown(retryAfterSeconds);
  }, [retryAfterSeconds, error]);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setInterval(() => {
      setCountdown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [countdown]);

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || asking) return;
    setAsking(true);
    setAskError(null);
    try {
      const res = await fetch("/api/market/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessModel,
          niche,
          productName: product.name,
          question: question.trim(),
        }),
      });
      const data = (await res.json()) as { answer?: string; error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Unable to fetch AI response.");
      }
      setAnswer(data.answer ?? "");
      setQuestion("");
    } catch (err: unknown) {
      setAskError(err instanceof Error ? err.message : "Failed to contact AI analyst.");
    } finally {
      setAsking(false);
    }
  };

  const formatCountdownLabel = (secs: number): string => {
    if (secs < 120) return `${secs}s`;
    const hours = Math.floor(secs / 3600);
    const mins = Math.ceil((secs % 3600) / 60);
    if (hours > 0) return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
    return `${mins}m`;
  };

  const shortCooldownActive = countdown > 0 && countdown <= 120;

  return (
    <section className="bg-white border border-[#E2E5F1] rounded-xl p-4 sm:p-6 flex flex-col justify-between min-w-0 overflow-hidden">
      <div className="min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div className="min-w-0">
            <h2 className="font-display text-lg font-bold text-[#1E1B4B]">
              AI Market Trend Brief
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 break-words">
              Live AI demand synthesis · <span className="text-[#4338CA] font-medium">{niche}</span> · {product.name}
            </p>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading || shortCooldownActive}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#4338CA] bg-[#EEF2FF] border border-indigo-200 rounded-lg hover:bg-indigo-100 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span>
              {loading
                ? "Analyzing..."
                : shortCooldownActive
                ? `Retry in ${formatCountdownLabel(countdown)}`
                : "Refresh Brief"}
            </span>
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div>
              <div className="font-semibold mb-1">AI Market Brief Unavailable</div>
              <div>{error}</div>
            </div>
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading || shortCooldownActive}
              className="self-start sm:self-center px-3 py-1.5 text-xs font-semibold text-red-700 bg-white border border-red-200 rounded-lg hover:bg-red-100 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {shortCooldownActive
                ? `Retry in ${formatCountdownLabel(countdown)}`
                : "Retry Now"}
            </button>
          </div>
        )}

        {loading && !analysis && (
          <div className="space-y-3 animate-pulse">
            <div className="h-5 bg-[#EEF2FF] rounded w-3/4" />
            <div className="h-4 bg-slate-100 rounded w-full" />
            <div className="h-4 bg-slate-100 rounded w-5/6" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              <div className="h-20 bg-[#F6F7FB] rounded-lg" />
              <div className="h-20 bg-[#F6F7FB] rounded-lg" />
            </div>
          </div>
        )}

        {analysis && (
          <div className="space-y-5">
            <div>
              <h3 className="font-display text-base font-bold text-[#1E1B4B] mb-1.5">
                {analysis.headline}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {analysis.demandSummary}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-slate-100">
              <div>
                <div className="text-xs font-semibold text-[#4338CA] mb-1">
                  Primary Buyer Trigger
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {analysis.buyerTrigger}
                </p>
              </div>
              <div>
                <div className="text-xs font-semibold text-[#4338CA] mb-1">
                  Channel &amp; Sourcing Play
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {analysis.channelStrategy}
                </p>
              </div>
              <div>
                <div className="text-xs font-semibold text-[#4338CA] mb-1">
                  Saturation &amp; Pricing Band
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {analysis.saturationRisk} ·{" "}
                  <span className="font-mono font-semibold text-[#1E1B4B]">
                    {analysis.recommendedRetailRange}
                  </span>
                </p>
              </div>
            </div>

            {analysis.creativeHooks && analysis.creativeHooks.length > 0 && (
              <div className="pt-3 border-t border-slate-100">
                <div className="text-xs font-semibold text-[#1E1B4B] mb-2">
                  High-Converting Creative Angles
                </div>
                <ul className="space-y-1.5">
                  {analysis.creativeHooks.map((hook, idx) => (
                    <li
                      key={idx}
                      className="text-xs text-slate-700 flex items-start gap-2.5"
                    >
                      <span className="font-mono text-[#4338CA] font-semibold tabular-nums shrink-0">
                        0{idx + 1}.
                      </span>
                      <span>{hook}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {analysis.emergingOpportunities &&
              analysis.emergingOpportunities.length > 0 && (
                <div className="pt-3 border-t border-slate-100">
                  <div className="text-xs font-semibold text-[#1E1B4B] mb-2">
                    Adjacent Rising Opportunities
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {analysis.emergingOpportunities.map((opp, idx) => (
                      <div
                        key={idx}
                        className="p-3 bg-[#F6F7FB] rounded-lg border border-[#E2E5F1]"
                      >
                        <div className="flex items-baseline justify-between gap-2 mb-1">
                          <span className="text-xs font-semibold text-[#1E1B4B] truncate">
                            {opp.title}
                          </span>
                          <span className="text-[11px] font-mono tabular-nums text-[#059669] font-semibold shrink-0">
                            {opp.estMargin}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 leading-relaxed">
                          {opp.signalReason}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
          </div>
        )}
      </div>

      {/* Interactive Analyst Q&A (Locked on Free Trial until Card Added) */}
      <div className="mt-6 pt-5 border-t border-[#E2E5F1]">
        {hasPaidPlan ? (
          <>
            <form onSubmit={handleAsk} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder={`Ask AI analyst about ${product.name} ads, suppliers, or bundling...`}
                className="flex-1 px-3.5 py-2 text-xs bg-[#F6F7FB] border border-[#E2E5F1] rounded-lg text-[#111322] placeholder:text-slate-400 focus:outline-none focus:border-[#4338CA] focus:bg-white transition-colors"
              />
              <button
                type="submit"
                disabled={asking || !question.trim()}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#4338CA] rounded-lg hover:bg-[#3730A3] disabled:opacity-40 transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{asking ? "Asking..." : "Ask Analyst"}</span>
              </button>
            </form>

            {askError && (
              <p role="alert" className="mt-2 text-xs text-red-600">
                {askError}
              </p>
            )}
            {answer && (
              <div className="mt-3 p-3.5 bg-[#EEF2FF] border border-indigo-200 rounded-lg text-xs text-[#1E1B4B] leading-relaxed">
                {answer}
              </div>
            )}
          </>
        ) : (
          <div className="p-4 bg-[#F6F7FB] border border-[#E2E5F1] rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <Lock className="w-4 h-4 text-[#4338CA] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-xs text-slate-600 leading-relaxed">
                <strong className="text-[#1E1B4B]">Custom AI Analyst Q&amp;A</strong> is part of the{" "}
                <strong className="text-[#1E1B4B]">{chosenPlanName}</strong> plan. Add your credit card to ask unlimited strategy questions.
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenBilling}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-[#4338CA] hover:bg-[#3730A3] rounded-lg transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Unlock {chosenPlanName}</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
