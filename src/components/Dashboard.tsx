import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  BarChart3,
  Calculator,
  ChevronRight,
  CreditCard,
  Lock,
  LogOut,
  Menu,
  Package,
  RefreshCw,
  ShieldCheck,
  Store,
  TrendingUp,
  Truck,
  X,
} from "lucide-react";
import {
  BUSINESS_MODELS,
  SUBSCRIPTION_PLANS,
  getBestSupplierForProduct,
  getModelLabel,
  getProductsForModelAndNiche,
} from "../data/marketData";
import { patchUserWorkspace } from "../services/workspaceService";
import type {
  AIAnalysisResult,
  BusinessModelId,
  PlanId,
  ShopifyConnectionState,
  TrendingProduct,
  UserSession,
} from "../types/market";
import { AITrendsPanel } from "./AITrendsPanel";
import { BrandMark } from "./BrandMark";
import { LiveVelocityChart } from "./LiveVelocityChart";
import { ProfitCalculator } from "./ProfitCalculator";
import { ShopifyModal } from "./ShopifyModal";
import { SiteFooter } from "./SiteFooter";
import { SupplierMatchCard } from "./SupplierMatchCard";
import { TrendingProductsTable } from "./TrendingProductsTable";
import type { LegalDocId } from "../data/legalDocs";

interface DashboardProps {
  session: UserSession;
  onUpdateModelAndNiche: (modelId: BusinessModelId, niche: string) => void;
  onUpdatePlan: (planId: PlanId) => void;
  onOpenBilling: (targetPlan?: PlanId) => void;
  onOpenLegal: (docId: LegalDocId) => void;
  onSignOut: () => void;
}

type DashboardSection = "overview" | "suppliers" | "products" | "ai" | "calculator";

const SPOTLIGHT_ROTATE_SECONDS = 120;
const LOCAL_AI_CACHE_PREFIX = "ventory_ai_brief_v1::";
const LOCAL_AI_CACHE_TTL_MS = 12 * 60 * 60 * 1000;

function isCompleteAIAnalysis(val: unknown): val is AIAnalysisResult {
  if (!val || typeof val !== "object") return false;
  const obj = val as Record<string, unknown>;
  return (
    typeof obj.headline === "string" &&
    obj.headline.trim().length > 0 &&
    typeof obj.demandSummary === "string" &&
    obj.demandSummary.trim().length > 0 &&
    typeof obj.buyerTrigger === "string" &&
    obj.buyerTrigger.trim().length > 0 &&
    typeof obj.channelStrategy === "string" &&
    obj.channelStrategy.trim().length > 0 &&
    Array.isArray(obj.creativeHooks) &&
    obj.creativeHooks.length > 0 &&
    Array.isArray(obj.emergingOpportunities) &&
    obj.emergingOpportunities.length > 0
  );
}

function readLocalAICache(cacheKey: string): AIAnalysisResult | null {
  try {
    const raw = window.localStorage.getItem(`${LOCAL_AI_CACHE_PREFIX}${cacheKey}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      analysis?: AIAnalysisResult;
      expiresAt?: number;
    };
    if (
      parsed?.analysis &&
      isCompleteAIAnalysis(parsed.analysis) &&
      parsed.expiresAt &&
      parsed.expiresAt > Date.now()
    ) {
      return parsed.analysis;
    }
    window.localStorage.removeItem(`${LOCAL_AI_CACHE_PREFIX}${cacheKey}`);
  } catch {
    // Ignore storage errors
  }
  return null;
}

function writeLocalAICache(cacheKey: string, analysis: AIAnalysisResult): void {
  if (!isCompleteAIAnalysis(analysis)) return;
  try {
    window.localStorage.setItem(
      `${LOCAL_AI_CACHE_PREFIX}${cacheKey}`,
      JSON.stringify({ analysis, expiresAt: Date.now() + LOCAL_AI_CACHE_TTL_MS })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export const Dashboard: React.FC<DashboardProps> = ({
  session,
  onUpdateModelAndNiche,
  onUpdatePlan,
  onOpenBilling,
  onOpenLegal,
  onSignOut,
}) => {
  const products = useMemo(
    () => getProductsForModelAndNiche(session.businessModel, session.niche),
    [session.businessModel, session.niche]
  );

  const [selectedProductId, setSelectedProductId] = useState<string>(() => {
    if (products.length === 0) return "spray-bottle";
    // Pick a time-window product on app load so returning visits surface a fresh product
    const timeBucketIdx = Math.floor(Date.now() / (5 * 60 * 1000)) % products.length;
    return products[timeBucketIdx]?.id ?? products[0].id;
  });
  const [nicheDraft, setNicheDraft] = useState<string>(session.niche);
  const [activeNav, setActiveNav] = useState<DashboardSection>("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [isLive, setIsLive] = useState(true);
  const [liveOffset, setLiveOffset] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [rotateCountdown, setRotateCountdown] = useState(SPOTLIGHT_ROTATE_SECONDS);

  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysisResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiRetryAfter, setAiRetryAfter] = useState<number>(0);

  const [shopifyOpen, setShopifyOpen] = useState(false);
  const [shopifyConnection, setShopifyConnection] =
    useState<ShopifyConnectionState | null>(
      session.shopifyDomain
        ? {
            connected: true,
            domain: session.shopifyDomain,
            shopName: session.shopifyDomain.replace(/\.myshopify\.com$/, ""),
            currency: "USD",
            connectionMode: "deep_link_ready",
            catalogProducts: [],
            pushedProductIds: [],
            connectedAt: session.trialStartedAt,
          }
        : null
    );
  const [imgFailed, setImgFailed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setNicheDraft(session.niche);
  }, [session.niche]);

  // Lock background page scroll while mobile sidebar drawer is open
  useEffect(() => {
    if (!mobileNavOpen) return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [mobileNavOpen]);

  // Debounce niche edits so typing does not fire repeated Gemini API or Firestore requests
  useEffect(() => {
    const trimmed = nicheDraft.trim();
    if (!trimmed || trimmed === session.niche) return;
    const timer = window.setTimeout(() => {
      onUpdateModelAndNiche(session.businessModel, trimmed);
    }, 850);
    return () => window.clearTimeout(timer);
  }, [nicheDraft, session.businessModel, session.niche, onUpdateModelAndNiche]);

  const prevModelNicheRef = useRef<string>(
    `${session.businessModel}::${session.niche}`
  );

  useEffect(() => {
    const currentKey = `${session.businessModel}::${session.niche}`;
    const modelOrNicheChanged = prevModelNicheRef.current !== currentKey;
    prevModelNicheRef.current = currentKey;

    if (modelOrNicheChanged || !products.some((p) => p.id === selectedProductId)) {
      const topProduct = products[0];
      if (topProduct && topProduct.id !== selectedProductId) {
        setSelectedProductId(topProduct.id);
        if (modelOrNicheChanged && session.userId) {
          void patchUserWorkspace(session.userId, {
            selectedProductId: topProduct.id,
          }).catch((err) => {
            console.error("Failed to persist selected product:", err);
          });
        }
      }
    }
  }, [session.businessModel, session.niche, session.userId, products, selectedProductId]);

  const activeProduct: TrendingProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) ?? products[0],
    [products, selectedProductId]
  );

  const supplierMatch = useMemo(
    () => getBestSupplierForProduct(session.businessModel, session.niche, activeProduct),
    [session.businessModel, session.niche, activeProduct]
  );

  useEffect(() => {
    if (!isLive) return;
    const timer = window.setInterval(() => {
      setLiveOffset((prev) => {
        const delta = Math.floor(Math.random() * 19) - 7;
        return Math.max(-45, Math.min(95, prev + delta));
      });
    }, 3200);
    return () => window.clearInterval(timer);
  }, [isLive]);

  useEffect(() => {
    setLiveOffset(0);
    setRotateCountdown(SPOTLIGHT_ROTATE_SECONDS);
  }, [activeProduct.id]);

  const handleRotateProduct = useCallback(() => {
    if (products.length <= 1) return;
    const currentIdx = products.findIndex((p) => p.id === activeProduct.id);
    const nextIdx = currentIdx >= 0 ? (currentIdx + 1) % products.length : 0;
    setSelectedProductId(products[nextIdx].id);
    setRotateCountdown(SPOTLIGHT_ROTATE_SECONDS);
  }, [products, activeProduct.id]);

  useEffect(() => {
    if (!autoRotate || !isLive || products.length <= 1) return;
    const timer = window.setInterval(() => {
      setRotateCountdown((prev) => {
        if (prev <= 1) {
          handleRotateProduct();
          return SPOTLIGHT_ROTATE_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [autoRotate, isLive, products.length, handleRotateProduct]);

  const abortRef = useRef<AbortController | null>(null);
  const analysisCacheRef = useRef<Map<string, AIAnalysisResult>>(new Map());
  const aiCooldownUntilRef = useRef<number>(0);

  const fetchAIAnalysis = useCallback(
    async (forceRefresh = false) => {
      const cacheKey = `${session.businessModel}::${session.niche
        .trim()
        .toLowerCase()}::${activeProduct.id}`;

      if (!forceRefresh) {
        const memCached = analysisCacheRef.current.get(cacheKey);
        if (memCached) {
          setAiAnalysis(memCached);
          setAiError(null);
          setAiRetryAfter(0);
          return;
        }
        const diskCached = readLocalAICache(cacheKey);
        if (diskCached) {
          analysisCacheRef.current.set(cacheKey, diskCached);
          setAiAnalysis(diskCached);
          setAiError(null);
          setAiRetryAfter(0);
          return;
        }
        // If automatic navigation occurs during an active quota cooldown, don't hammer the endpoint
        if (aiCooldownUntilRef.current > Date.now()) {
          return;
        }
      } else {
        aiCooldownUntilRef.current = 0;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setAiLoading(true);
      setAiError(null);
      setAiRetryAfter(0);
      try {
        const res = await fetch("/api/market/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            businessModel: getModelLabel(session.businessModel),
            niche: session.niche,
            productName: activeProduct.name,
            forceRefresh,
            productMetrics: {
              unitCost: activeProduct.unitCost,
              retailPrice: activeProduct.retailPrice,
              dailyOrders: activeProduct.dailyOrders,
              searchGrowth7d: `${activeProduct.searchGrowth7d}%`,
              saturation: activeProduct.saturation,
            },
          }),
        });
        const data = (await res.json()) as {
          analysis?: AIAnalysisResult;
          error?: string;
          retryAfterSeconds?: number;
        };
        if (!res.ok) {
          const retrySecs = data.retryAfterSeconds ?? 0;
          if (res.status === 429 && retrySecs > 0) {
            aiCooldownUntilRef.current =
              Date.now() + Math.min(retrySecs, 120) * 1000;
          }
          setAiRetryAfter(retrySecs);
          throw new Error(data.error || "Failed to generate AI market analysis.");
        }
        if (!controller.signal.aborted && data.analysis) {
          aiCooldownUntilRef.current = 0;
          analysisCacheRef.current.set(cacheKey, data.analysis);
          writeLocalAICache(cacheKey, data.analysis);
          setAiAnalysis(data.analysis);
        }
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setAiError(
          err instanceof Error ? err.message : "Failed to load AI market brief."
        );
      } finally {
        if (!controller.signal.aborted) {
          setAiLoading(false);
        }
      }
    },
    [session.businessModel, session.niche, activeProduct]
  );

  useEffect(() => {
    void fetchAIAnalysis(false);
    return () => {
      abortRef.current?.abort();
    };
  }, [fetchAIAnalysis]);

  const overviewRef = useRef<HTMLDivElement>(null);
  const suppliersRef = useRef<HTMLDivElement>(null);
  const productsRef = useRef<HTMLDivElement>(null);
  const aiRef = useRef<HTMLDivElement>(null);
  const calcRef = useRef<HTMLDivElement>(null);

  const scrollToSection = (section: DashboardSection) => {
    setActiveNav(section);
    setMobileNavOpen(false);
    const map: Record<DashboardSection, React.RefObject<HTMLDivElement | null>> = {
      overview: overviewRef,
      suppliers: suppliersRef,
      products: productsRef,
      ai: aiRef,
      calculator: calcRef,
    };
    map[section].current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const modelLabel = getModelLabel(session.businessModel);
  const currentPlan =
    SUBSCRIPTION_PLANS.find((p) => p.id === session.planId) ??
    SUBSCRIPTION_PLANS[1];
  const isOwnerAccount =
    session.email.trim().toLowerCase() === "shoukatfm1979@gmail.com";
  const hasVerifiedCard = session.billingStatus === "card_verified";
  const trialStartMs = Date.parse(session.trialStartedAt || "");
  const trialLengthMs = 3 * 24 * 60 * 60 * 1000;
  const trialMsRemaining = Number.isNaN(trialStartMs)
    ? trialLengthMs
    : trialStartMs + trialLengthMs - Date.now();
  const isTrialActive = !hasVerifiedCard && trialMsRemaining > 0;
  const trialHoursLeft = Math.max(1, Math.ceil(trialMsRemaining / (60 * 60 * 1000)));
  const trialTimeLabel =
    trialHoursLeft >= 24
      ? `${Math.ceil(trialHoursLeft / 24)}d left`
      : `${trialHoursLeft}h left`;
  const hasPaidPlan = hasVerifiedCard || isTrialActive || isOwnerAccount;

  const liveOrders = Math.max(50, activeProduct.dailyOrders + liveOffset);
  const isAffiliate = session.businessModel === "affiliate_marketing";
  const isSaas = session.businessModel === "saas";

  const affiliatePayout =
    activeProduct.affiliatePayout ??
    Number(
      (
        activeProduct.retailPrice *
        ((activeProduct.affiliateCommissionPct ?? 20) / 100)
      ).toFixed(2)
    );

  const grossMarginPct = isAffiliate
    ? activeProduct.affiliateCommissionPct ??
      (activeProduct.retailPrice > 0
        ? (affiliatePayout / activeProduct.retailPrice) * 100
        : 20)
    : activeProduct.retailPrice > 0
    ? ((activeProduct.retailPrice -
        activeProduct.unitCost -
        activeProduct.shippingCost) /
        activeProduct.retailPrice) *
      100
    : 0;

  const estDailyRevenue = isAffiliate
    ? liveOrders * affiliatePayout
    : liveOrders * activeProduct.retailPrice;

  const handleSelectProduct = (p: TrendingProduct) => {
    setSelectedProductId(p.id);
    if (session.userId) {
      void patchUserWorkspace(session.userId, { selectedProductId: p.id }).catch(
        (err) => {
          console.error("Failed to persist selected product:", err);
        }
      );
    }
    overviewRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const sidebarContent = (
    <div className="flex flex-col h-full gap-5 overflow-y-auto overscroll-y-contain touch-pan-y p-5 bg-white border-r border-[#E2E5F1]">
      <div className="space-y-6 shrink-0">
        <div className="flex items-center justify-between">
          <BrandMark size="sm" />
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="lg:hidden p-1 text-slate-500 hover:text-[#1E1B4B]"
            aria-label="Close navigation menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="space-y-1" aria-label="Dashboard sections">
          {(
            [
              { id: "overview", label: "Live Overview", icon: TrendingUp },
              {
                id: "suppliers",
                label: isAffiliate
                  ? "Affiliate Program"
                  : isSaas
                  ? "SaaS Stack"
                  : "Best Supplier",
                icon: Truck,
              },
              { id: "ai", label: "AI Trend Brief", icon: Activity },
              { id: "calculator", label: "Profit Calculator", icon: Calculator },
              { id: "products", label: "Trending Products", icon: BarChart3 },
            ] as Array<{
              id: DashboardSection;
              label: string;
              icon: React.ComponentType<{ className?: string }>;
            }>
          ).map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-[#1E1B4B] text-white"
                    : "text-slate-600 hover:bg-[#EEF2FF] hover:text-[#4338CA]"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => {
              setMobileNavOpen(false);
              if (hasPaidPlan) {
                setShopifyOpen(true);
              } else {
                onOpenBilling();
              }
            }}
            className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-[#059669] hover:bg-emerald-50 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-3">
              <Store className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Shopify Sync</span>
            </span>
            <span className="font-mono text-[11px]">
              {!hasPaidPlan ? "Card Req." : shopifyConnection ? "Live" : "Setup"}
            </span>
          </button>
        </nav>

        <div className="pt-5 border-t border-[#E2E5F1] space-y-4">
          <div>
            <label
              htmlFor="sidebar-model-select"
              className="block text-[11px] font-semibold text-slate-500 mb-1.5"
            >
              Business Model
            </label>
            <select
              id="sidebar-model-select"
              value={session.businessModel}
              onChange={(e) => {
                const nextId = e.target.value as BusinessModelId;
                const nextModel = BUSINESS_MODELS.find((m) => m.id === nextId);
                onUpdateModelAndNiche(
                  nextId,
                  nextModel?.recommendedNiches[0] ?? session.niche
                );
              }}
              className="w-full px-2.5 py-2 text-xs font-semibold bg-[#F6F7FB] border border-[#E2E5F1] rounded-lg text-[#1E1B4B] focus:outline-none focus:border-[#4338CA]"
            >
              {BUSINESS_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="sidebar-niche-preset"
              className="block text-[11px] font-semibold text-slate-500 mb-1.5"
            >
              Switch Niche
            </label>
            <select
              id="sidebar-niche-preset"
              value={
                (
                  BUSINESS_MODELS.find((m) => m.id === session.businessModel)
                    ?.recommendedNiches ?? []
                ).includes(session.niche)
                  ? session.niche
                  : "__custom__"
              }
              onChange={(e) => {
                if (e.target.value !== "__custom__") {
                  setNicheDraft(e.target.value);
                  onUpdateModelAndNiche(session.businessModel, e.target.value);
                }
              }}
              className="w-full px-2.5 py-2 text-xs font-semibold bg-[#F6F7FB] border border-[#E2E5F1] rounded-lg text-[#1E1B4B] focus:outline-none focus:border-[#4338CA] mb-2"
            >
              {(
                BUSINESS_MODELS.find((m) => m.id === session.businessModel)
                  ?.recommendedNiches ?? []
              ).map((preset) => (
                <option key={preset} value={preset}>
                  {preset}
                </option>
              ))}
              {!(
                BUSINESS_MODELS.find((m) => m.id === session.businessModel)
                  ?.recommendedNiches ?? []
              ).includes(session.niche) && (
                <option value="__custom__">Custom: {session.niche}</option>
              )}
            </select>

            <label
              htmlFor="sidebar-niche-input"
              className="block text-[10px] font-medium text-slate-400 mb-1"
            >
              Or type any custom niche
            </label>
            <input
              id="sidebar-niche-input"
              type="text"
              maxLength={120}
              value={nicheDraft}
              onChange={(e) => setNicheDraft(e.target.value)}
              onBlur={() => {
                const trimmed = nicheDraft.trim();
                if (trimmed && trimmed !== session.niche) {
                  onUpdateModelAndNiche(session.businessModel, trimmed);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  const trimmed = nicheDraft.trim();
                  if (trimmed && trimmed !== session.niche) {
                    onUpdateModelAndNiche(session.businessModel, trimmed);
                  }
                }
              }}
              className="w-full px-2.5 py-2 text-xs bg-[#F6F7FB] border border-[#E2E5F1] rounded-lg text-[#111322] focus:outline-none focus:border-[#4338CA]"
            />
          </div>
        </div>
      </div>

      <div className="mt-auto pt-5 border-t border-[#E2E5F1] space-y-3 shrink-0">
        <div className="text-xs">
          <div className="font-semibold text-[#1E1B4B] truncate">
            {session.fullName} · {session.workspaceName}
          </div>
          <div className="text-slate-500 truncate">{session.email}</div>
          <div className="mt-2 space-y-2">
            <label
              htmlFor="sidebar-plan-select"
              className="block text-[10px] font-semibold text-slate-500"
            >
              {isOwnerAccount
                ? `Owner Access · ${currentPlan.name}`
                : hasVerifiedCard
                ? `Active Plan (${currentPlan.priceLabel}/mo)`
                : isTrialActive
                ? `Free Trial · ${trialTimeLabel} (All Features)`
                : `Trial Ended (${currentPlan.priceLabel}/mo)`}
            </label>
            <select
              id="sidebar-plan-select"
              value={session.planId}
              onChange={(e) => onUpdatePlan(e.target.value as PlanId)}
              className="w-full px-2 py-1.5 text-[11px] font-mono font-semibold text-[#4338CA] bg-[#EEF2FF] border border-indigo-200 rounded-md focus:outline-none focus:border-[#4338CA]"
            >
              {SUBSCRIPTION_PLANS.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.name} ({plan.priceLabel}/mo)
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                setMobileNavOpen(false);
                onOpenBilling();
              }}
              className={`w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-[11px] font-semibold rounded-lg transition-colors cursor-pointer ${
                hasVerifiedCard || isOwnerAccount || isTrialActive
                  ? "bg-emerald-50 text-[#059669] border border-emerald-200 hover:bg-emerald-100"
                  : "bg-[#059669] text-white hover:bg-[#047857]"
              }`}
            >
              <CreditCard className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {hasVerifiedCard
                  ? `${session.cardBrand || "Paddle"}${session.cardLast4 ? ` •••• ${session.cardLast4}` : " · Active"}`
                  : isOwnerAccount
                  ? "Owner · Billing Optional"
                  : isTrialActive
                  ? "3-Day Free Trial · Add Billing"
                  : `Add Billing · Unlock ${currentPlan.name}`}
              </span>
            </button>
          </div>
        </div>
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => {
              setMobileNavOpen(false);
              onOpenLegal("privacy");
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-[#4338CA] bg-[#EEF2FF] border border-indigo-200 rounded-lg hover:bg-indigo-100 transition-colors cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Legal, Privacy &amp; Data</span>
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-600 border border-[#E2E5F1] rounded-lg hover:bg-[#F6F7FB] hover:text-[#1E1B4B] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F7FB] text-[#111322] flex overflow-x-hidden">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {mobileNavOpen && (
        <div className="fixed inset-0 h-dvh z-50 lg:hidden flex overscroll-none">
          <div
            className="fixed inset-0 bg-[#1E1B4B]/40 touch-none"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10 overflow-hidden overscroll-contain">
            {sidebarContent}
          </div>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur border-b border-[#E2E5F1] px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 -ml-1 text-slate-600 hover:text-[#1E1B4B] shrink-0"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm min-w-0 overflow-hidden"
            >
              <span className="text-[#4338CA] font-medium whitespace-nowrap shrink-0">
                {modelLabel}
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" aria-hidden="true" />
              <span className="text-slate-500 truncate min-w-0">
                {session.niche}
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0 hidden sm:block" aria-hidden="true" />
              <span className="font-semibold text-[#1E1B4B] truncate hidden sm:block">
                Live Market
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => (hasPaidPlan ? setShopifyOpen(true) : onOpenBilling())}
              className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !hasPaidPlan
                  ? "bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100"
                  : shopifyConnection
                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
                  : "bg-[#4338CA] text-white hover:bg-[#3730A3]"
              }`}
            >
              {hasPaidPlan ? (
                <Store className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <CreditCard className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span className="sm:hidden">
                {!hasPaidPlan
                  ? "Add Card"
                  : shopifyConnection
                  ? "Shopify Live"
                  : "Shopify"}
              </span>
              <span className="hidden sm:inline">
                {!hasPaidPlan
                  ? `Unlock ${currentPlan.name} (Add Card)`
                  : shopifyConnection
                  ? `Shopify: ${shopifyConnection.shopName}`
                  : "Integrate Shopify"}
              </span>
            </button>
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full min-w-0 mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 sm:space-y-8">
          {!hasPaidPlan && (
            <div className="bg-[#1E1B4B] text-white rounded-xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 mb-1">
                  <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>3-Day Free Trial Ended</span>
                </div>
                <p className="text-xs sm:text-sm text-indigo-100 leading-relaxed">
                  Your 3-day no-card Free Trial has finished. You can still browse live rotating products &amp; AI market analysis, or add a payment card to keep full <strong className="text-white">{currentPlan.name} ({currentPlan.priceLabel}/mo)</strong> tools unlocked.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenBilling()}
                className="px-4 py-2.5 text-xs font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-lg transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <CreditCard className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Enter Credit Card to Continue {currentPlan.name}</span>
              </button>
            </div>
          )}

          <div ref={overviewRef}>
            <section className="bg-white border border-[#E2E5F1] rounded-xl overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                <div className="lg:col-span-4 bg-[#EEF2FF] min-h-[240px] relative">
                  {activeProduct.imageUrl && !imgFailed[activeProduct.id] ? (
                    <img
                      src={activeProduct.imageUrl}
                      alt={activeProduct.name}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setImgFailed((prev) => ({
                          ...prev,
                          [activeProduct.id]: true,
                        }))
                      }
                      className="w-full h-full lg:h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full min-h-[240px] bg-gradient-to-br from-[#EEF2FF] to-indigo-100 flex flex-col items-center justify-center p-6 text-center">
                      <Package
                        className="w-10 h-10 text-[#4338CA] mb-2"
                        aria-hidden="true"
                      />
                      <span className="text-xs font-semibold text-[#1E1B4B]">
                        {activeProduct.name}
                      </span>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-8 p-4 sm:p-6 lg:p-8 flex flex-col justify-between min-w-0">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 mb-2">
                      <div className="text-xs font-semibold text-[#4338CA] break-words">
                        #{activeProduct.rank} Trending Right Now · {activeProduct.category} · +{activeProduct.searchGrowth7d}% 7d Velocity
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setAutoRotate((prev) => !prev)}
                          className="text-[11px] font-mono text-slate-600 bg-[#F6F7FB] border border-[#E2E5F1] px-2 py-1 rounded-md hover:border-[#4338CA] transition-colors cursor-pointer"
                        >
                          {autoRotate && isLive
                            ? `Rotating in ${rotateCountdown}s`
                            : "Rotation Paused"}
                        </button>
                        {products.length > 1 && (
                          <button
                            type="button"
                            onClick={handleRotateProduct}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4338CA] bg-[#EEF2FF] border border-indigo-200 px-2.5 py-1 rounded-md hover:bg-indigo-100 transition-colors cursor-pointer"
                          >
                            <RefreshCw className="w-3 h-3" aria-hidden="true" />
                            <span>Next Product</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1E1B4B] text-balance break-words mb-2">
                      {activeProduct.name}
                    </h1>
                    <div className="text-xs font-mono text-slate-500 mb-3">
                      {activeProduct.supplierRegion}
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed break-words mb-6">
                      {activeProduct.summary}
                    </p>
                  </div>

                  <div className="min-w-0">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 py-4 border-y border-slate-100 mb-6">
                      <div className="min-w-0">
                        <div className="text-[11px] text-slate-500 mb-0.5">
                          {isAffiliate
                            ? "Conversions / Day"
                            : isSaas
                            ? "New Seats / Day"
                            : "Live Orders / Day"}
                        </div>
                        <div className="font-mono text-base sm:text-lg font-bold tabular-nums text-[#1E1B4B]">
                          {liveOrders.toLocaleString()}
                        </div>
                      </div>
                      <div className="min-w-0">
                        <div className="text-[11px] text-slate-500 mb-0.5">
                          {isAffiliate
                            ? "Profit / Offer Value"
                            : isSaas
                            ? "Infra / Monthly Price"
                            : "Unit Cost / Retail"}
                        </div>
                        <div className="font-mono text-base sm:text-lg font-bold tabular-nums text-[#1E1B4B] break-words">
                          {isAffiliate ? (
                            <>
                              +${affiliatePayout.toFixed(2)} / $
                              {activeProduct.retailPrice.toFixed(0)}
                            </>
                          ) : (
                            <>
                              ${activeProduct.unitCost.toFixed(2)} / $
                              {activeProduct.retailPrice.toFixed(2)}
                            </>
                          )}
                        </div>
                      </div>
                      <div className="min-w-0">
                        <div className="text-[11px] text-slate-500 mb-0.5">
                          {isAffiliate
                            ? "Commission Rate"
                            : isSaas
                            ? "Gross SaaS Margin"
                            : "Gross Margin"}
                        </div>
                        <div className="font-mono text-base sm:text-lg font-bold tabular-nums text-[#059669]">
                          {grossMarginPct.toFixed(1)}%
                        </div>
                      </div>
                      <div className="min-w-0">
                        <div className="text-[11px] text-slate-500 mb-0.5">
                          {isAffiliate
                            ? "Daily Commission Pool"
                            : isSaas
                            ? "Est. Daily New MRR"
                            : "Market Est. Daily GMV"}
                        </div>
                        <div className="font-mono text-base sm:text-lg font-bold tabular-nums text-[#1E1B4B]">
                          ${Math.round(estDailyRevenue).toLocaleString()}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          hasPaidPlan ? setShopifyOpen(true) : onOpenBilling()
                        }
                        className="px-4 py-2.5 text-xs font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-lg transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {hasPaidPlan ? (
                          <Store className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        ) : (
                          <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        )}
                        <span>
                          {!hasPaidPlan
                            ? `Unlock Shopify Sync (${currentPlan.name})`
                            : shopifyConnection
                            ? "Push Product to Shopify"
                            : "Connect Shopify & Import"}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          hasPaidPlan ? scrollToSection("calculator") : onOpenBilling()
                        }
                        className="px-4 py-2.5 text-xs font-semibold text-[#4338CA] bg-[#EEF2FF] border border-indigo-200 hover:bg-indigo-100 rounded-lg transition-colors text-center cursor-pointer"
                      >
                        {hasPaidPlan ? "Model Unit Profit" : "Unlock Profit Calculator"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <div ref={suppliersRef}>
            <SupplierMatchCard
              planId={session.planId}
              hasPlanAccess={hasPaidPlan}
              isTrialActive={isTrialActive && !isOwnerAccount}
              businessModel={session.businessModel}
              niche={session.niche}
              product={activeProduct}
              supplierMatch={supplierMatch}
              onUpgradePlan={onUpdatePlan}
              onOpenBilling={onOpenBilling}
            />
          </div>

          <LiveVelocityChart
            businessModel={session.businessModel}
            productName={activeProduct.name}
            seriesMap={activeProduct.velocitySeries}
            liveOffset={liveOffset}
            isLive={isLive}
            onToggleLive={() => setIsLive((prev) => !prev)}
          />

          <div ref={aiRef}>
            <AITrendsPanel
              businessModel={session.businessModel}
              niche={session.niche}
              product={activeProduct}
              analysis={aiAnalysis}
              loading={aiLoading}
              error={aiError}
              retryAfterSeconds={aiRetryAfter}
              hasPaidPlan={hasPaidPlan}
              chosenPlanName={currentPlan.name}
              onRefresh={() => void fetchAIAnalysis(true)}
              onOpenBilling={() => onOpenBilling()}
            />
          </div>

          <div ref={calcRef}>
            {hasPaidPlan ? (
              <ProfitCalculator
                userId={session.userId}
                businessModel={session.businessModel}
                product={activeProduct}
              />
            ) : (
              <section className="bg-white border border-[#E2E5F1] rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="min-w-0 max-w-2xl">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#4338CA] mb-1">
                    <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Starter, Basic &amp; Premium Feature</span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-[#1E1B4B]">
                    Unit Economics &amp; Profit Calculator
                  </h2>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Model real margin, ad CPA, break-even ROAS, and save scenarios to your account by entering your credit card to activate <strong className="text-[#1E1B4B]">{currentPlan.name} ({currentPlan.priceLabel}/mo)</strong>.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenBilling()}
                  className="px-4 py-2.5 text-xs font-semibold text-white bg-[#4338CA] hover:bg-[#3730A3] rounded-lg transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <CreditCard className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Enter Card to Unlock</span>
                </button>
              </section>
            )}
          </div>

          <div ref={productsRef}>
            {hasPaidPlan ? (
              <TrendingProductsTable
                businessModel={session.businessModel}
                products={products}
                selectedProductId={activeProduct.id}
                onSelectProduct={handleSelectProduct}
              />
            ) : (
              <section className="bg-white border border-[#E2E5F1] rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="min-w-0 max-w-2xl">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#4338CA] mb-1">
                    <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Starter, Basic &amp; Premium Feature</span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-[#1E1B4B]">
                    Full Ranked Trending Products Database ({products.length} Winning Products)
                  </h2>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Free Trial automatically rotates live spotlight products. Enter your credit card to unlock filtering, sorting, and on-demand switching across all ranked {nicheDraft || session.niche} products.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenBilling()}
                  className="px-4 py-2.5 text-xs font-semibold text-white bg-[#4338CA] hover:bg-[#3730A3] rounded-lg transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <CreditCard className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Enter Card to Unlock</span>
                </button>
              </section>
            )}
          </div>
        </main>

        <SiteFooter onOpenLegal={onOpenLegal} />
      </div>

      <ShopifyModal
        isOpen={shopifyOpen}
        onClose={() => setShopifyOpen(false)}
        connection={shopifyConnection}
        activeProduct={activeProduct}
        recommendedVendor={
          session.planId === "starter" ? undefined : supplierMatch.primary.name
        }
        onConnect={(conn) => {
          setShopifyConnection(conn);
          if (session.userId) {
            void patchUserWorkspace(session.userId, {
              shopifyDomain: conn.domain,
            }).catch((err) => {
              console.error("Failed to persist Shopify domain:", err);
            });
          }
        }}
        onDisconnect={() => {
          setShopifyConnection(null);
          if (session.userId) {
            void patchUserWorkspace(session.userId, { shopifyDomain: "" }).catch(
              (err) => {
                console.error("Failed to clear Shopify domain:", err);
              }
            );
          }
        }}
        onMarkPushed={(productId) =>
          setShopifyConnection((prev) =>
            prev
              ? {
                  ...prev,
                  pushedProductIds: Array.from(
                    new Set([...prev.pushedProductIds, productId])
                  ),
                }
              : prev
          )
        }
      />
    </div>
  );
};
