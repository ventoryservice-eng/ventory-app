import React, { useEffect, useState } from "react";
import { BookmarkPlus, RotateCcw, Trash2 } from "lucide-react";
import {
  deleteSavedCalculation,
  saveCalculationSnapshot,
  subscribeSavedCalculations,
  type SavedCalculationDoc,
} from "../services/workspaceService";
import type { BusinessModelId, TrendingProduct } from "../types/market";

interface ProfitCalculatorProps {
  userId?: string;
  businessModel: BusinessModelId;
  product: TrendingProduct;
}

export const ProfitCalculator: React.FC<ProfitCalculatorProps> = ({
  userId,
  businessModel,
  product,
}) => {
  const isAffiliate = businessModel === "affiliate_marketing";
  const defaultGrossIncome = isAffiliate
    ? product.affiliatePayout ??
      Number(
        (
          product.retailPrice *
          ((product.affiliateCommissionPct ?? 20) / 100)
        ).toFixed(2)
      )
    : product.retailPrice;

  const [retailPrice, setRetailPrice] = useState<number>(defaultGrossIncome);
  const [unitCost, setUnitCost] = useState<number>(
    isAffiliate ? 0 : product.unitCost
  );
  const [shippingCost, setShippingCost] = useState<number>(
    isAffiliate ? 0 : product.shippingCost
  );
  const [adCpa, setAdCpa] = useState<number>(
    Number(
      (
        (product.adCpc / Math.max(0.01, product.conversionRate / 100)) *
        (isAffiliate ? 0.25 : 0.45)
      ).toFixed(2)
    )
  );
  const [feeRatePct, setFeeRatePct] = useState<number>(
    businessModel === "amazon_reseller"
      ? 15.0
      : businessModel === "saas"
      ? 3.2
      : isAffiliate
      ? 0.0
      : 2.9
  );
  const [returnRatePct, setReturnRatePct] = useState<number>(
    businessModel === "saas" || isAffiliate ? 2.0 : 4.5
  );
  const [monthlyUnits, setMonthlyUnits] = useState<number>(
    businessModel === "saas" ? 180 : isAffiliate ? 220 : 650
  );

  const [savedScenarios, setSavedScenarios] = useState<SavedCalculationDoc[]>([]);
  const [saving, setSaving] = useState(false);
  const [calcError, setCalcError] = useState<string | null>(null);

  useEffect(() => {
    const nextIncome = isAffiliate
      ? product.affiliatePayout ??
        Number(
          (
            product.retailPrice *
            ((product.affiliateCommissionPct ?? 20) / 100)
          ).toFixed(2)
        )
      : product.retailPrice;
    setRetailPrice(nextIncome);
    setUnitCost(isAffiliate ? 0 : product.unitCost);
    setShippingCost(isAffiliate ? 0 : product.shippingCost);
    setAdCpa(
      Number(
        Math.max(
          isAffiliate ? 0 : 2.5,
          (product.adCpc / Math.max(0.01, product.conversionRate / 100)) *
            (isAffiliate ? 0.25 : 0.45)
        ).toFixed(2)
      )
    );
    setFeeRatePct(
      businessModel === "amazon_reseller"
        ? 15.0
        : businessModel === "saas"
        ? 3.2
        : isAffiliate
        ? 0.0
        : 2.9
    );
    setReturnRatePct(businessModel === "saas" || isAffiliate ? 2.0 : 4.5);
  }, [product, businessModel, isAffiliate]);

  useEffect(() => {
    if (!userId) return;
    const unsubscribe = subscribeSavedCalculations(
      userId,
      (items) => {
        setSavedScenarios(items);
        setCalcError(null);
      },
      () => {
        setCalcError("Unable to sync saved profit scenarios right now.");
      }
    );
    return () => unsubscribe();
  }, [userId]);

  const handleReset = () => {
    setRetailPrice(defaultGrossIncome);
    setUnitCost(isAffiliate ? 0 : product.unitCost);
    setShippingCost(isAffiliate ? 0 : product.shippingCost);
    setAdCpa(
      Number(
        Math.max(
          isAffiliate ? 0 : 2.5,
          (product.adCpc / Math.max(0.01, product.conversionRate / 100)) *
            (isAffiliate ? 0.25 : 0.45)
        ).toFixed(2)
      )
    );
    setFeeRatePct(
      businessModel === "amazon_reseller"
        ? 15.0
        : businessModel === "saas"
        ? 3.2
        : isAffiliate
        ? 0.0
        : 2.9
    );
    setReturnRatePct(businessModel === "saas" || isAffiliate ? 2.0 : 4.5);
    setMonthlyUnits(businessModel === "saas" ? 180 : isAffiliate ? 220 : 650);
  };

  const gatewayFixedFee =
    businessModel === "saas" ||
    businessModel === "ecommerce" ||
    businessModel === "dropshipping"
      ? 0.3
      : 0;
  const platformFeePerUnit = (retailPrice * feeRatePct) / 100 + gatewayFixedFee;
  const returnAllowancePerUnit = (retailPrice * returnRatePct) / 100;
  const totalCostPerUnit =
    unitCost + shippingCost + adCpa + platformFeePerUnit + returnAllowancePerUnit;
  const netProfitPerUnit = retailPrice - totalCostPerUnit;
  const netMarginPct = retailPrice > 0 ? (netProfitPerUnit / retailPrice) * 100 : 0;
  const grossMarginBeforeAds =
    retailPrice > 0
      ? ((retailPrice - unitCost - shippingCost - platformFeePerUnit) / retailPrice) * 100
      : 0;
  const breakEvenRoas =
    grossMarginBeforeAds > 0 ? 100 / grossMarginBeforeAds : 0;

  const monthlyRevenue = retailPrice * monthlyUnits;
  const monthlyNetProfit = netProfitPerUnit * monthlyUnits;
  const monthlyAdSpend = adCpa * monthlyUnits;

  const isProfitable = netProfitPerUnit >= 0;

  const cogsPct =
    retailPrice > 0
      ? Math.min(100, ((unitCost + shippingCost) / retailPrice) * 100)
      : 0;
  const adsPct =
    retailPrice > 0
      ? Math.min(100 - cogsPct, (adCpa / retailPrice) * 100)
      : 0;
  const feesPct =
    retailPrice > 0
      ? Math.min(
          100 - cogsPct - adsPct,
          ((platformFeePerUnit + returnAllowancePerUnit) / retailPrice) * 100
        )
      : 0;
  const profitBarPct = Math.max(0, 100 - cogsPct - adsPct - feesPct);

  const handleSaveScenario = async () => {
    if (!userId || saving) return;
    setSaving(true);
    setCalcError(null);
    try {
      await saveCalculationSnapshot(userId, {
        productName: product.name,
        businessModel,
        retailPrice,
        unitCost,
        shippingCost,
        adCpa,
        monthlyUnits,
        netProfitPerUnit,
      });
    } catch {
      setCalcError("Could not save profit scenario to your account. Please retry.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteScenario = async (calcId: string) => {
    if (!userId) return;
    setCalcError(null);
    try {
      await deleteSavedCalculation(userId, calcId);
    } catch {
      setCalcError("Could not delete saved scenario. Please retry.");
    }
  };

  return (
    <section className="bg-white border border-[#E2E5F1] rounded-xl p-4 sm:p-6 min-w-0 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="min-w-0">
          <h2 className="font-display text-lg font-bold text-[#1E1B4B]">
            Unit Economics &amp; Profit Calculator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 break-words">
            Calibrated for <span className="text-[#4338CA] font-semibold">{product.name}</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {userId && (
            <button
              type="button"
              onClick={handleSaveScenario}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#4338CA] rounded-lg hover:bg-[#3730A3] disabled:opacity-50 transition-colors cursor-pointer"
            >
              <BookmarkPlus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{saving ? "Saving..." : "Save to Account"}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#4338CA] bg-[#EEF2FF] border border-indigo-200 rounded-lg hover:bg-indigo-100 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Defaults</span>
          </button>
        </div>
      </div>

      {calcError && (
        <div
          role="alert"
          className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700"
        >
          {calcError}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 xl:gap-8">
        <div className="xl:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 min-w-0">
          <label className="block">
            <span className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
              <span>
                {isAffiliate
                  ? "Commission Payout ($)"
                  : businessModel === "saas"
                  ? "Monthly Price ($)"
                  : "Selling Price ($)"}
              </span>
              <span className="font-mono tabular-nums text-[#1E1B4B] font-semibold">
                ${retailPrice.toFixed(2)}
              </span>
            </span>
            <input
              type="number"
              min="1"
              step="0.5"
              value={retailPrice}
              onChange={(e) => {
                const v = Number(e.target.value);
                setRetailPrice(Number.isFinite(v) ? Math.max(0, v) : 0);
              }}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F6F7FB] border border-[#E2E5F1] rounded-lg focus:outline-none focus:border-[#4338CA] focus:bg-white"
            />
          </label>

          <label className="block">
            <span className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
              <span>
                {isAffiliate
                  ? "Content / Tool Cost ($)"
                  : businessModel === "saas"
                  ? "Infra / API Cost ($)"
                  : "Unit COGS ($)"}
              </span>
              <span className="font-mono tabular-nums text-[#1E1B4B] font-semibold">
                ${unitCost.toFixed(2)}
              </span>
            </span>
            <input
              type="number"
              min="0"
              step="0.1"
              value={unitCost}
              onChange={(e) => {
                const v = Number(e.target.value);
                setUnitCost(Number.isFinite(v) ? Math.max(0, v) : 0);
              }}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F6F7FB] border border-[#E2E5F1] rounded-lg focus:outline-none focus:border-[#4338CA] focus:bg-white"
            />
          </label>

          <label className="block">
            <span className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
              <span>
                {isAffiliate
                  ? "Funnel / Software Fee ($)"
                  : businessModel === "saas"
                  ? "Onboarding Cost ($)"
                  : "Fulfillment & Shipping ($)"}
              </span>
              <span className="font-mono tabular-nums text-[#1E1B4B] font-semibold">
                ${shippingCost.toFixed(2)}
              </span>
            </span>
            <input
              type="number"
              min="0"
              step="0.1"
              value={shippingCost}
              onChange={(e) => {
                const v = Number(e.target.value);
                setShippingCost(Number.isFinite(v) ? Math.max(0, v) : 0);
              }}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F6F7FB] border border-[#E2E5F1] rounded-lg focus:outline-none focus:border-[#4338CA] focus:bg-white"
            />
          </label>

          <label className="block">
            <span className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
              <span>{isAffiliate ? "Traffic Cost / Sale ($)" : "Ad Spend / CPA ($)"}</span>
              <span className="font-mono tabular-nums text-[#1E1B4B] font-semibold">
                ${adCpa.toFixed(2)}
              </span>
            </span>
            <input
              type="number"
              min="0"
              step="0.25"
              value={adCpa}
              onChange={(e) => {
                const v = Number(e.target.value);
                setAdCpa(Number.isFinite(v) ? Math.max(0, v) : 0);
              }}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F6F7FB] border border-[#E2E5F1] rounded-lg focus:outline-none focus:border-[#4338CA] focus:bg-white"
            />
          </label>

          <label className="block">
            <span className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
              <span>Platform / Gateway Fee (%)</span>
              <span className="font-mono tabular-nums text-[#1E1B4B] font-semibold">
                {feeRatePct.toFixed(1)}%
              </span>
            </span>
            <input
              type="number"
              min="0"
              max="50"
              step="0.1"
              value={feeRatePct}
              onChange={(e) => {
                const v = Number(e.target.value);
                setFeeRatePct(Number.isFinite(v) ? Math.min(50, Math.max(0, v)) : 0);
              }}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F6F7FB] border border-[#E2E5F1] rounded-lg focus:outline-none focus:border-[#4338CA] focus:bg-white"
            />
          </label>

          <label className="block">
            <span className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
              <span>
                {isAffiliate
                  ? "Monthly Conversions"
                  : businessModel === "saas"
                  ? "Active Monthly Seats"
                  : "Monthly Unit Volume"}
              </span>
              <span className="font-mono tabular-nums text-[#4338CA] font-semibold">
                {monthlyUnits.toLocaleString()}
              </span>
            </span>
            <input
              type="range"
              min="50"
              max="5000"
              step="50"
              value={monthlyUnits}
              onChange={(e) => setMonthlyUnits(Number(e.target.value))}
              className="w-full accent-[#4338CA] mt-2 cursor-pointer"
            />
          </label>
        </div>

        <div className="xl:col-span-5 border-t xl:border-t-0 xl:border-l border-[#E2E5F1] pt-6 xl:pt-0 xl:pl-8 flex flex-col justify-between min-w-0">
          <div>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="min-w-0">
                <div className="text-xs text-slate-500 mb-1">
                  {isAffiliate
                    ? "Net Profit / Referral"
                    : businessModel === "saas"
                    ? "Net Profit / Seat"
                    : "Net Profit / Unit"}
                </div>
                <div
                  className={`font-display text-xl sm:text-2xl font-bold tabular-nums ${
                    isProfitable ? "text-[#059669]" : "text-red-600"
                  }`}
                >
                  {isProfitable ? "+" : "-"}${Math.abs(netProfitPerUnit).toFixed(2)}
                </div>
              </div>
              <div className="min-w-0">
                <div className="text-xs text-slate-500 mb-1">Net Margin</div>
                <div
                  className={`font-display text-xl sm:text-2xl font-bold tabular-nums ${
                    isProfitable ? "text-[#1E1B4B]" : "text-red-600"
                  }`}
                >
                  {netMarginPct.toFixed(1)}%
                </div>
              </div>
              <div className="min-w-0">
                <div className="text-xs text-slate-500 mb-1">Monthly Net Profit</div>
                <div
                  className={`font-mono text-base sm:text-lg font-bold tabular-nums ${
                    monthlyNetProfit >= 0 ? "text-[#059669]" : "text-red-600"
                  }`}
                >
                  {monthlyNetProfit >= 0 ? "" : "-"}$
                  {Math.abs(Math.round(monthlyNetProfit)).toLocaleString()}
                </div>
              </div>
              <div className="min-w-0">
                <div className="text-xs text-slate-500 mb-1">
                  {isAffiliate ? "Break-Even Traffic ROAS" : "Break-Even ROAS"}
                </div>
                <div className="font-mono text-base sm:text-lg font-bold tabular-nums text-[#4338CA]">
                  {breakEvenRoas > 0 ? `${breakEvenRoas.toFixed(2)}x` : "N/A"}
                </div>
              </div>
            </div>

            <div className="mb-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                <span>Revenue Allocation</span>
                <span className="font-mono tabular-nums text-[#1E1B4B] font-medium">
                  ${monthlyRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })} / mo gross
                </span>
              </div>
              <div className="h-2.5 w-full bg-[#F6F7FB] rounded-full overflow-hidden flex">
                <div
                  style={{ width: `${cogsPct}%` }}
                  className="bg-[#1E1B4B] h-full"
                  title={
                    isAffiliate
                      ? "Tool & Funnel Cost"
                      : businessModel === "saas"
                      ? "Infra & Onboarding"
                      : "COGS & Shipping"
                  }
                />
                <div
                  style={{ width: `${adsPct}%` }}
                  className="bg-[#4338CA] h-full"
                  title={isAffiliate ? "Traffic CPA" : "Ad CPA"}
                />
                <div
                  style={{ width: `${feesPct}%` }}
                  className="bg-slate-400 h-full"
                  title="Fees & Refunds"
                />
                <div
                  style={{ width: `${profitBarPct}%` }}
                  className="bg-[#059669] h-full"
                  title="Net Profit"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4 mt-3 text-[11px] text-slate-600">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-xs bg-[#1E1B4B] inline-block shrink-0" />
                    {isAffiliate
                      ? "Tool + Funnel"
                      : businessModel === "saas"
                      ? "Infra + Onboard"
                      : "COGS + Ship"}
                  </span>
                  <span className="font-mono tabular-nums">
                    ${(unitCost + shippingCost).toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-xs bg-[#4338CA] inline-block shrink-0" />
                    {isAffiliate ? "Traffic / CPA" : "Ad CPA"}
                  </span>
                  <span className="font-mono tabular-nums">${adCpa.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-xs bg-slate-400 inline-block shrink-0" />
                    {isAffiliate || businessModel === "saas" ? "Fees + Refunds" : "Fees + Returns"}
                  </span>
                  <span className="font-mono tabular-nums">
                    ${(platformFeePerUnit + returnAllowancePerUnit).toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-xs bg-[#059669] inline-block shrink-0" />
                    {isAffiliate ? "Monthly Traffic" : "Monthly Ad Budget"}
                  </span>
                  <span className="font-mono tabular-nums">
                    ${Math.round(monthlyAdSpend).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Saved Scenarios List (Persisted per User in Firestore) */}
      {userId && savedScenarios.length > 0 && (
        <div className="mt-6 pt-5 border-t border-[#E2E5F1]">
          <div className="text-xs font-semibold text-[#1E1B4B] mb-2.5">
            Saved Account Profit Scenarios ({savedScenarios.length})
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {savedScenarios.slice(0, 6).map((item) => (
              <div
                key={item.id}
                className="p-3 bg-[#F6F7FB] border border-[#E2E5F1] rounded-lg flex items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => {
                    setRetailPrice(item.retailPrice);
                    setUnitCost(item.unitCost);
                    setShippingCost(item.shippingCost);
                    setAdCpa(item.adCpa);
                    setMonthlyUnits(item.monthlyUnits);
                  }}
                  className="text-left min-w-0 flex-1 cursor-pointer"
                >
                  <div className="text-xs font-semibold text-[#1E1B4B] truncate">
                    {item.productName}
                  </div>
                  <div className="text-[11px] font-mono tabular-nums text-slate-600">
                    ${item.retailPrice.toFixed(2)} ·{" "}
                    <span className="text-[#059669] font-semibold">
                      +${item.netProfitPerUnit.toFixed(2)}/unit
                    </span>{" "}
                    · {item.monthlyUnits}/mo
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => void handleDeleteScenario(item.id)}
                  className="p-1.5 text-slate-400 hover:text-red-600 transition-colors shrink-0 cursor-pointer"
                  aria-label="Delete saved calculation"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
