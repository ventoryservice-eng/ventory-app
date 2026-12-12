import React, { useMemo, useState } from "react";
import { ArrowUpDown, Search } from "lucide-react";
import type { BusinessModelId, TrendingProduct } from "../types/market";

interface TrendingProductsTableProps {
  businessModel: BusinessModelId;
  products: TrendingProduct[];
  selectedProductId: string;
  onSelectProduct: (product: TrendingProduct) => void;
}

type FilterMode = "all" | "low_comp" | "high_margin" | "exploding";
type SortField = "rank" | "dailyOrders" | "searchGrowth7d" | "margin";

export const TrendingProductsTable: React.FC<TrendingProductsTableProps> = ({
  businessModel,
  products,
  selectedProductId,
  onSelectProduct,
}) => {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterMode>("all");
  const [sortField, setSortField] = useState<SortField>("rank");
  const [sortAsc, setSortAsc] = useState(true);

  const isAffiliate = businessModel === "affiliate_marketing";
  const isSaas = businessModel === "saas";

  const calcMargin = (p: TrendingProduct) => {
    if (isAffiliate) {
      if (p.affiliateCommissionPct !== undefined) return p.affiliateCommissionPct;
      const payout = p.affiliatePayout ?? p.retailPrice * 0.2;
      return p.retailPrice > 0 ? (payout / p.retailPrice) * 100 : 20;
    }
    return p.retailPrice > 0
      ? ((p.retailPrice - p.unitCost - p.shippingCost) / p.retailPrice) * 100
      : 0;
  };

  const filtered = useMemo(() => {
    return products
      .filter((p) => {
        const q = search.trim().toLowerCase();
        if (
          q &&
          !p.name.toLowerCase().includes(q) &&
          !p.category.toLowerCase().includes(q)
        ) {
          return false;
        }
        if (filter === "low_comp") {
          return p.saturation === "Low" || p.saturation === "Low-Medium";
        }
        if (filter === "high_margin") {
          return calcMargin(p) >= 65;
        }
        if (filter === "exploding") {
          return p.searchGrowth7d >= 170;
        }
        return true;
      })
      .sort((a, b) => {
        let diff = 0;
        if (sortField === "rank") diff = a.rank - b.rank;
        if (sortField === "dailyOrders") diff = a.dailyOrders - b.dailyOrders;
        if (sortField === "searchGrowth7d") diff = a.searchGrowth7d - b.searchGrowth7d;
        if (sortField === "margin") diff = calcMargin(a) - calcMargin(b);
        return sortAsc ? diff : -diff;
      });
  }, [products, search, filter, sortField, sortAsc]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(field === "rank");
    }
  };

  return (
    <section className="bg-white border border-[#E2E5F1] rounded-xl overflow-hidden min-w-0">
      <div className="p-4 sm:p-6 border-b border-[#E2E5F1] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[#1E1B4B]">
            Ranked Trending Products
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Click any product row to load its velocity chart, profit model, and AI brief
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative">
            <Search
              className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products or categories..."
              className="pl-8 pr-3 py-1.5 text-xs bg-[#F6F7FB] border border-[#E2E5F1] rounded-lg text-[#111322] placeholder:text-slate-400 focus:outline-none focus:border-[#4338CA] focus:bg-white w-full sm:w-56"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#F6F7FB] border border-[#E2E5F1] rounded-lg overflow-x-auto">
            {(
              [
                { id: "all", label: "All" },
                { id: "exploding", label: "Exploding" },
                { id: "low_comp", label: "Low Saturation" },
                { id: "high_margin", label: "65%+ Margin" },
              ] as Array<{ id: FilterMode; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === tab.id
                    ? "bg-[#4338CA] text-white"
                    : "text-slate-600 hover:text-[#1E1B4B]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-10 text-center">
          <p className="text-sm text-slate-500 mb-3">
            No products matched your current filter criteria.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setFilter("all");
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#4338CA] rounded-lg hover:bg-[#3730A3] transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E5F1] bg-[#F6F7FB] text-[11px] font-semibold text-slate-500">
                <th className="py-3 px-5">
                  <button
                    type="button"
                    onClick={() => toggleSort("rank")}
                    className="inline-flex items-center gap-1 hover:text-[#1E1B4B] cursor-pointer"
                  >
                    <span>Rank / Product</span>
                    <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-3 px-4 text-right">
                  {isAffiliate ? "Payout / Sale" : isSaas ? "Infra Cost" : "Unit Cost"}
                </th>
                <th className="py-3 px-4 text-right">
                  {isAffiliate ? "Offer Value" : isSaas ? "MRR Price" : "Retail"}
                </th>
                <th className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort("margin")}
                    className="inline-flex items-center gap-1 hover:text-[#1E1B4B] cursor-pointer"
                  >
                    <span>{isAffiliate ? "Comm. Rate" : "Gross Margin"}</span>
                    <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort("dailyOrders")}
                    className="inline-flex items-center gap-1 hover:text-[#1E1B4B] cursor-pointer"
                  >
                    <span>
                      {isAffiliate ? "Sales / Day" : isSaas ? "Seats / Day" : "Orders / Day"}
                    </span>
                    <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort("searchGrowth7d")}
                    className="inline-flex items-center gap-1 hover:text-[#1E1B4B] cursor-pointer"
                  >
                    <span>7d Velocity</span>
                    <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-3 px-5 text-right">Saturation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.map((product) => {
                const isActive = product.id === selectedProductId;
                const margin = calcMargin(product);
                return (
                  <tr
                    key={product.id}
                    onClick={() => onSelectProduct(product)}
                    className={`transition-colors cursor-pointer ${
                      isActive ? "bg-[#EEF2FF]/70" : "hover:bg-[#F6F7FB]"
                    }`}
                  >
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs text-[#4338CA] font-semibold tabular-nums w-5 shrink-0">
                          #{product.rank}
                        </span>
                        <div className="min-w-0">
                          <div className="font-semibold text-[#1E1B4B] text-xs sm:text-sm truncate max-w-[280px]">
                            {product.name}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {product.category} · {product.supplierRegion}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs tabular-nums text-slate-600 whitespace-nowrap">
                      {isAffiliate
                        ? `+$${(
                            product.affiliatePayout ?? product.retailPrice * 0.2
                          ).toFixed(2)}`
                        : `$${product.unitCost.toFixed(2)}`}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs tabular-nums font-medium text-[#1E1B4B] whitespace-nowrap">
                      ${product.retailPrice.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs tabular-nums font-semibold text-[#059669] whitespace-nowrap">
                      {margin.toFixed(1)}%
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs tabular-nums text-[#1E1B4B] whitespace-nowrap">
                      {product.dailyOrders.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs tabular-nums font-semibold text-[#059669] whitespace-nowrap">
                      +{product.searchGrowth7d}%
                    </td>
                    <td className="py-3.5 px-5 text-right text-xs font-medium text-slate-700 whitespace-nowrap">
                      {product.saturation}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
