export type BusinessModelId =
  | "ecommerce"
  | "dropshipping"
  | "amazon_reseller"
  | "affiliate_marketing"
  | "saas";

export type PlanId = "starter" | "basic" | "premium";
export type BillingStatus = "trial_free" | "card_verified";

export interface BusinessModelOption {
  id: BusinessModelId;
  name: string;
  subtitle: string;
  revenueFocus: string;
  avgMarginRange: string;
  startupSpeed: string;
  recommendedNiches: string[];
}

export interface SubscriptionPlan {
  id: PlanId;
  name: string;
  audience: string;
  priceMonthly: number;
  priceLabel: string;
  limitsSummary: string;
  features: Array<{
    label: string;
    value: string;
  }>;
  highlighted?: boolean;
}

export interface TrendingProduct {
  id: string;
  rank: number;
  name: string;
  category: string;
  models: BusinessModelId[];
  unitCost: number;
  retailPrice: number;
  shippingCost: number;
  dailyOrders: number;
  searchGrowth7d: number;
  adCpc: number;
  conversionRate: number;
  saturation: "Low" | "Low-Medium" | "Medium" | "High";
  supplierRegion: string;
  summary: string;
  imageUrl?: string;
  affiliateCommissionPct?: number;
  affiliatePayout?: number;
  velocitySeries: {
    "24H": number[];
    "7D": number[];
    "30D": number[];
    "90D": number[];
  };
}

export interface AIAnalysisResult {
  headline: string;
  demandSummary: string;
  buyerTrigger: string;
  channelStrategy: string;
  saturationRisk: string;
  recommendedRetailRange: string;
  creativeHooks: string[];
  emergingOpportunities: Array<{
    title: string;
    estMargin: string;
    signalReason: string;
  }>;
}

export interface ShopifyConnectionState {
  connected: boolean;
  domain: string;
  shopName: string;
  currency: string;
  connectionMode: "admin_api" | "storefront_catalog" | "deep_link_ready";
  adminToken?: string;
  catalogProducts: Array<{
    id: string;
    title: string;
    price: string;
    handle: string;
    productType: string;
  }>;
  pushedProductIds: string[];
  connectedAt: string;
}

export interface UserSession {
  userId?: string;
  fullName: string;
  email: string;
  workspaceName: string;
  authToken?: string;
  businessModel: BusinessModelId;
  niche: string;
  planId: PlanId;
  billingStatus: BillingStatus;
  cardBrand?: string;
  cardLast4?: string;
  cardVerifiedAt?: string;
  paddleTransactionId?: string;
  paddleSubscriptionId?: string;
  paddleCustomerId?: string;
  selectedProductId?: string;
  shopifyDomain?: string;
  trialStartedAt: string;
}

export interface SupplierProfile {
  id: string;
  name: string;
  tagline: string;
  websiteUrl: string;
  region: string;
  dispatchSpeed: string;
  moq: string;
  fulfillmentType: string;
  highlights: string[];
  matchReason: string;
  estimatedUnitCostNote: string;
  estimatedProfitNote: string;
}

export interface SupplierMatchResult {
  sectionBadge: string;
  sectionTitle: string;
  sectionSubtitlePrefix: string;
  metricLabels: {
    speed: string;
    moq: string;
    integration: string;
  };
  primary: SupplierProfile;
  alternatives: SupplierProfile[];
}


