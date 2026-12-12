import React, { useEffect, useState } from "react";
import { Check, Download, ExternalLink, Store, X } from "lucide-react";
import type { ShopifyConnectionState, TrendingProduct } from "../types/market";

interface ShopifyModalProps {
  isOpen: boolean;
  onClose: () => void;
  connection: ShopifyConnectionState | null;
  activeProduct: TrendingProduct;
  recommendedVendor?: string;
  onConnect: (state: ShopifyConnectionState) => void;
  onDisconnect: () => void;
  onMarkPushed: (productId: string) => void;
}

export const ShopifyModal: React.FC<ShopifyModalProps> = ({
  isOpen,
  onClose,
  connection,
  activeProduct,
  recommendedVendor,
  onConnect,
  onDisconnect,
  onMarkPushed,
}) => {
  const [storeDomain, setStoreDomain] = useState(connection?.domain ?? "");
  const [adminToken, setAdminToken] = useState(connection?.adminToken ?? "");
  const [connecting, setConnecting] = useState(false);
  const [pushing, setPushing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pushStatus, setPushStatus] = useState<{
    message: string;
    adminUrl: string;
  } | null>(null);

  useEffect(() => {
    setError(null);
    setPushStatus(null);
  }, [isOpen, activeProduct.id]);

  useEffect(() => {
    setStoreDomain(connection?.domain ?? "");
    setAdminToken(connection?.adminToken ?? "");
  }, [connection?.domain, connection?.adminToken]);

  if (!isOpen) return null;

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeDomain.trim()) return;
    setConnecting(true);
    setError(null);
    setPushStatus(null);
    try {
      const res = await fetch("/api/shopify/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeDomain: storeDomain.trim(),
          adminToken: adminToken.trim() || undefined,
        }),
      });
      const data = (await res.json()) as Partial<ShopifyConnectionState> & {
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "Failed to connect Shopify store.");
      }

      onConnect({
        connected: true,
        domain: data.domain!,
        shopName: data.shopName!,
        currency: data.currency || "USD",
        connectionMode: data.connectionMode || "deep_link_ready",
        adminToken: adminToken.trim() || undefined,
        catalogProducts: data.catalogProducts || [],
        pushedProductIds: connection?.pushedProductIds ?? [],
        connectedAt: data.connectedAt || new Date().toISOString(),
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not connect Shopify store.");
    } finally {
      setConnecting(false);
    }
  };

  const handlePushProduct = async () => {
    if (!connection) return;
    setPushing(true);
    setError(null);
    try {
      const res = await fetch("/api/shopify/push-product", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeDomain: connection.domain,
          adminToken: connection.adminToken,
          product: {
            ...activeProduct,
            vendor: recommendedVendor || "Independent Supplier",
          },
        }),
      });
      const data = (await res.json()) as {
        pushed?: boolean;
        message?: string;
        adminUrl?: string;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "Failed to push product.");
      }
      onMarkPushed(activeProduct.id);
      setPushStatus({
        message: data.message || `Synced ${activeProduct.name} to Shopify.`,
        adminUrl: data.adminUrl || `https://${connection.domain}/admin/products`,
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Push failed.");
    } finally {
      setPushing(false);
    }
  };

  const handleDownloadShopifyCsv = () => {
    const handle = activeProduct.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const headers = [
      "Handle",
      "Title",
      "Body (HTML)",
      "Vendor",
      "Type",
      "Published",
      "Variant Price",
      "Variant Compare At Price",
      "Cost per item",
      "Status",
    ];
    const row = [
      handle,
      `"${activeProduct.name.replace(/"/g, '""')}"`,
      `"<p>${activeProduct.summary.replace(/"/g, '""')}</p>"`,
      `"${(recommendedVendor || "Independent Supplier").replace(/"/g, '""')}"`,
      `"${activeProduct.category}"`,
      "TRUE",
      activeProduct.retailPrice.toFixed(2),
      (activeProduct.retailPrice * 1.35).toFixed(2),
      activeProduct.unitCost.toFixed(2),
      "draft",
    ];
    const csv = `${headers.join(",")}\n${row.join(",")}\n`;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${handle}-shopify-import.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1E1B4B]/50 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shopify-modal-title"
    >
      <div className="bg-white border border-[#E2E5F1] rounded-xl w-full max-w-xl overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-[#E2E5F1] flex items-center justify-between bg-[#F6F7FB]">
          <div className="flex items-center gap-2.5">
            <Store className="w-4 h-4 text-[#059669]" aria-hidden="true" />
            <h2 id="shopify-modal-title" className="font-display text-base font-bold text-[#1E1B4B]">
              Shopify Store Integration
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-[#1E1B4B] rounded-lg transition-colors cursor-pointer"
            aria-label="Close Shopify modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {!connection ? (
            <form onSubmit={handleConnect} className="space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed">
                Connect your Shopify storefront to sync live catalog pricing and push winning products like{" "}
                <strong className="text-[#1E1B4B]">{activeProduct.name}</strong> directly into your product drafts.
              </p>

              <div>
                <label
                  htmlFor="shopify-domain"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Shopify Store Domain
                </label>
                <input
                  id="shopify-domain"
                  type="text"
                  required
                  value={storeDomain}
                  onChange={(e) => setStoreDomain(e.target.value)}
                  placeholder="your-brand.myshopify.com"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F6F7FB] border border-[#E2E5F1] rounded-lg text-[#111322] placeholder:text-slate-400 focus:outline-none focus:border-[#4338CA] focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="shopify-token"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Admin API Access Token (Optional — for 1-click Draft Push)
                </label>
                <input
                  id="shopify-token"
                  type="password"
                  value={adminToken}
                  onChange={(e) => setAdminToken(e.target.value)}
                  placeholder="shpat_... (leave blank for Storefront & CSV sync)"
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#F6F7FB] border border-[#E2E5F1] rounded-lg text-[#111322] placeholder:text-slate-400 focus:outline-none focus:border-[#4338CA] focus:bg-white"
                />
                <p className="text-[11px] text-slate-500 mt-1.5">
                  Without an Admin token, Ventory verifies your storefront catalog and generates Shopify-ready CSV imports &amp; Admin draft links.
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700"
                >
                  {error}
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-[#1E1B4B] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={connecting || !storeDomain.trim()}
                  className="px-5 py-2.5 text-xs font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-lg disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {connecting ? "Connecting Store..." : "Connect Shopify Store"}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-5">
              <div className="p-4 bg-[#F6F7FB] border border-[#E2E5F1] rounded-lg flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#059669] mb-0.5">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Connected to Shopify</span>
                  </div>
                  <div className="font-display text-sm font-bold text-[#1E1B4B]">
                    {connection.shopName}
                  </div>
                  <div className="text-xs font-mono text-slate-500">
                    {connection.domain} · {connection.currency} ·{" "}
                    {connection.connectionMode === "admin_api"
                      ? "Admin API Active"
                      : connection.connectionMode === "storefront_catalog"
                      ? "Live Storefront Catalog Synced"
                      : "CSV & Admin Link Mode"}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onDisconnect}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600 border border-[#E2E5F1] bg-white rounded-lg hover:text-red-600 hover:border-red-200 transition-colors cursor-pointer"
                >
                  Disconnect
                </button>
              </div>

              {connection.catalogProducts.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-[#1E1B4B] mb-2">
                    Synced Storefront Products ({connection.catalogProducts.length})
                  </div>
                  <div className="border border-[#E2E5F1] rounded-lg divide-y divide-slate-100 max-h-40 overflow-y-auto">
                    {connection.catalogProducts.map((item) => (
                      <div
                        key={item.id}
                        className="px-3.5 py-2 flex items-center justify-between gap-3 text-xs"
                      >
                        <span className="text-[#1E1B4B] font-medium truncate">
                          {item.title}
                        </span>
                        <span className="font-mono tabular-nums text-slate-600 shrink-0">
                          ${item.price}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="border-t border-[#E2E5F1] pt-4">
                <div className="text-xs font-semibold text-[#1E1B4B] mb-2">
                  Import Trending Product to {connection.shopName}
                </div>
                <div className="p-3.5 bg-white border border-[#E2E5F1] rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                  <div>
                    <div className="text-xs font-semibold text-[#1E1B4B]">
                      {activeProduct.name}
                    </div>
                    <div className="text-[11px] font-mono tabular-nums text-slate-500">
                      Cost ${activeProduct.unitCost.toFixed(2)} · Suggested Retail $
                      {activeProduct.retailPrice.toFixed(2)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleDownloadShopifyCsv}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#4338CA] bg-[#EEF2FF] border border-indigo-200 rounded-lg hover:bg-indigo-100 transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Shopify CSV</span>
                    </button>
                    <button
                      type="button"
                      onClick={handlePushProduct}
                      disabled={pushing}
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-lg disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      {pushing
                        ? "Pushing..."
                        : connection.pushedProductIds.includes(activeProduct.id)
                        ? "Push Again"
                        : "Push to Shopify"}
                    </button>
                  </div>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 mb-3"
                  >
                    {error}
                  </div>
                )}

                {pushStatus && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 flex items-center justify-between gap-3">
                    <span>{pushStatus.message}</span>
                    <a
                      href={pushStatus.adminUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-semibold underline shrink-0"
                    >
                      <span>Open Admin</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
