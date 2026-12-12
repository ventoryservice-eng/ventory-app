import type {
  BusinessModelId,
  BusinessModelOption,
  SubscriptionPlan,
  SupplierMatchResult,
  SupplierProfile,
  TrendingProduct,
} from "../types/market";
import sprayBottleImg from "../assets/images/product_spray_bottle_1795959342650.jpg";
import ledDeskBarImg from "../assets/images/product_led_desk_bar_1795959342940.jpg";
import portableBlenderImg from "../assets/images/product_portable_blender_1795959343112.jpg";
import petBrushImg from "../assets/images/product_pet_grooming_brush_1795959344774.jpg";

export const BUSINESS_MODELS: BusinessModelOption[] = [
  {
    id: "ecommerce",
    name: "E-Commerce",
    subtitle: "Direct-to-consumer branded storefronts with repeat customer equity.",
    revenueFocus: "Brand LTV & Repeat Orders",
    avgMarginRange: "42% – 68%",
    startupSpeed: "2–4 weeks",
    recommendedNiches: [
      "Home & Kitchen Essentials",
      "Clean Beauty & Skincare",
      "Minimalist Desk & Workspace",
      "Functional Wellness & Hydration",
      "Modern Pet Care",
      "Eco Home Refills",
    ],
  },
  {
    id: "dropshipping",
    name: "Dropshipping",
    subtitle: "Zero-inventory agile product testing powered by real-time ad velocity.",
    revenueFocus: "Fast Product Validation & Cashflow",
    avgMarginRange: "55% – 76%",
    startupSpeed: "24–72 hours",
    recommendedNiches: [
      "Home & Kitchen Essentials",
      "Haircare & Mist Styling",
      "Pet Grooming & Accessories",
      "Ergonomic Desk Gadgets",
      "Portable Fitness & Recovery",
      "Auto Detailing & Travel",
    ],
  },
  {
    id: "amazon_reseller",
    name: "Amazon Reseller",
    subtitle: "Buy-Box arbitrage, wholesale bundles, and high-velocity FBA listings.",
    revenueFocus: "Search Intent & FBA Turn Rate",
    avgMarginRange: "24% – 41%",
    startupSpeed: "1–2 weeks",
    recommendedNiches: [
      "Household & Cleaning Refills",
      "Kitchen Prep & Storage",
      "Office & Productivity Gear",
      "Pet Supplies & Grooming",
      "Beauty Tools & Applicators",
      "Outdoor & Hydration",
    ],
  },
  {
    id: "affiliate_marketing",
    name: "Affiliate Marketing",
    subtitle: "Content-driven buyer intent routing with recurring & high-ticket commissions.",
    revenueFocus: "EPC & Recurring Commission",
    avgMarginRange: "30% – 85% Net",
    startupSpeed: "3–7 days",
    recommendedNiches: [
      "AI Workflow & Creator Tools",
      "Home & Kitchen Viral Finds",
      "B2B Finance & E-Commerce Stack",
      "Fitness & Longevity Gear",
      "Remote Workspace Setups",
      "Skincare & Beauty Routines",
    ],
  },
  {
    id: "saas",
    name: "SaaS",
    subtitle: "Subscription software solving recurring B2B or prosumer operational bottlenecks.",
    revenueFocus: "MRR Growth & Net Dollar Retention",
    avgMarginRange: "78% – 91% Gross",
    startupSpeed: "2–6 weeks",
    recommendedNiches: [
      "Shopify Store Optimization",
      "AI Customer Support & Ops",
      "Creator Analytics & Attribution",
      "Local Service Automation",
      "B2B Inventory & Margin Ops",
      "Compliance & Workflow Micro-SaaS",
    ],
  },
];

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: "starter",
    name: "Starter",
    audience: "For solo operators validating first winning products",
    priceMonthly: 9.99,
    priceLabel: "$9.99",
    limitsSummary: "1 active niche · 250 daily market scans",
    features: [
      { label: "Tracked Niches", value: "1 Niche" },
      { label: "Product Velocity Scans", value: "250 / day" },
      { label: "AI Trend Briefs", value: "15 / month" },
      { label: "Profit & Margin Calculator", value: "Full Model Access" },
      { label: "Supplier & Partner Match", value: "Basic & Premium" },
      { label: "Shopify Sync", value: "CSV Export Ready" },
    ],
  },
  {
    id: "basic",
    name: "Basic",
    audience: "For scaling sellers & active Shopify storefronts",
    priceMonthly: 24.99,
    priceLabel: "$24.99",
    limitsSummary: "5 active niches · Hourly live telemetry",
    highlighted: true,
    features: [
      { label: "Tracked Niches", value: "5 Niches" },
      { label: "Product Velocity Scans", value: "2,500 / day" },
      { label: "AI Trend Briefs", value: "Unlimited" },
      { label: "Profit & Ad ROAS Modeling", value: "Multi-Channel" },
      { label: "Supplier & Partner Match", value: "Top Niche Partner" },
      { label: "Shopify Sync", value: "1-Store Direct Push" },
    ],
  },
  {
    id: "premium",
    name: "Premium",
    audience: "For high-volume brands, aggregators & agencies",
    priceMonthly: 49.99,
    priceLabel: "$49.99",
    limitsSummary: "Unlimited niches · 15-sec live market stream",
    features: [
      { label: "Tracked Niches", value: "Unlimited" },
      { label: "Product Velocity Scans", value: "Unlimited Live Stream" },
      { label: "AI Trend Briefs", value: "Unlimited + Custom Q&A" },
      { label: "Profit & Cohort Forecasting", value: "Portfolio Mode" },
      { label: "Supplier & Partner Match", value: "Top + 2 Backup Partners" },
      { label: "Shopify Sync", value: "Multi-Store Admin API" },
    ],
  },
];

export const TRENDING_PRODUCTS: TrendingProduct[] = [
  {
    id: "spray-bottle",
    rank: 1,
    name: "Continuous Fine-Mist Glass Spray Bottle",
    category: "Home & Kitchen / Haircare Mist",
    models: ["dropshipping", "ecommerce", "amazon_reseller", "affiliate_marketing"],
    unitCost: 2.85,
    retailPrice: 24.99,
    shippingCost: 3.4,
    dailyOrders: 1840,
    searchGrowth7d: 248,
    adCpc: 0.68,
    conversionRate: 4.3,
    saturation: "Low-Medium",
    supplierRegion: "CN / US 3PL (4-day dispatch)",
    summary:
      "Refillable UV-shielded amber glass bottle with 360-degree continuous micro-mist trigger. Viral across kitchen oil/vinegar misting, plant care, and curl-refresh routines with high multi-pack AOV.",
    imageUrl: sprayBottleImg,
    velocitySeries: {
      "24H": [1410, 1465, 1520, 1495, 1580, 1630, 1690, 1715, 1760, 1790, 1815, 1840],
      "7D": [740, 890, 1060, 1210, 1440, 1680, 1840],
      "30D": [310, 395, 480, 560, 720, 910, 1180, 1420, 1660, 1840],
      "90D": [140, 190, 260, 350, 490, 680, 920, 1290, 1590, 1840],
    },
  },
  {
    id: "led-desk-bar",
    rank: 2,
    name: "Asymmetric LED Monitor Light Bar + Rotary Puck",
    category: "Ergonomic Workspace",
    models: ["ecommerce", "dropshipping", "amazon_reseller", "affiliate_marketing"],
    unitCost: 11.4,
    retailPrice: 59.99,
    shippingCost: 5.2,
    dailyOrders: 1290,
    searchGrowth7d: 174,
    adCpc: 0.94,
    conversionRate: 3.6,
    saturation: "Low",
    supplierRegion: "Shenzhen / EU & US Warehouse",
    summary:
      "Zero-glare optical aluminum desk lamp with wireless machined-metal dimmer puck. Strong desk-setup organic reach and high margin retention on Shopify and Amazon.",
    imageUrl: ledDeskBarImg,
    velocitySeries: {
      "24H": [980, 1015, 1050, 1080, 1120, 1145, 1170, 1205, 1225, 1250, 1270, 1290],
      "7D": [690, 760, 845, 930, 1040, 1180, 1290],
      "30D": [410, 470, 530, 620, 740, 880, 990, 1110, 1210, 1290],
      "90D": [220, 290, 380, 460, 580, 710, 860, 1020, 1170, 1290],
    },
  },
  {
    id: "portable-blender",
    rank: 3,
    name: "Cordless USB-C High-Torque Smoothie Bottle",
    category: "Fitness & Hydration",
    models: ["dropshipping", "ecommerce", "amazon_reseller"],
    unitCost: 8.9,
    retailPrice: 44.99,
    shippingCost: 4.8,
    dailyOrders: 1120,
    searchGrowth7d: 132,
    adCpc: 0.85,
    conversionRate: 3.4,
    saturation: "Medium",
    supplierRegion: "US / UK Local 3PL",
    summary:
      "600ml insulated blending bottle with 6-blade stainless motor and self-cleaning cycle. High-intent morning routine impulse buy with strong bundle upsell potential.",
    imageUrl: portableBlenderImg,
    velocitySeries: {
      "24H": [880, 905, 930, 945, 975, 1005, 1030, 1055, 1075, 1090, 1105, 1120],
      "7D": [680, 720, 780, 840, 920, 1040, 1120],
      "30D": [490, 540, 610, 690, 760, 830, 910, 990, 1060, 1120],
      "90D": [300, 370, 440, 520, 610, 720, 840, 960, 1040, 1120],
    },
  },
  {
    id: "pet-steam-brush",
    rank: 4,
    name: "Steam Mist Pet Grooming & De-Shedding Brush",
    category: "Modern Pet Care",
    models: ["dropshipping", "ecommerce", "amazon_reseller", "affiliate_marketing"],
    unitCost: 3.7,
    retailPrice: 29.99,
    shippingCost: 3.6,
    dailyOrders: 1460,
    searchGrowth7d: 196,
    adCpc: 0.61,
    conversionRate: 4.6,
    saturation: "Low-Medium",
    supplierRegion: "US / CA Fulfillment",
    summary:
      "Gentle warm micro-steam silicone brush that loosens dander and static fur without pulling. Demonstrates immediate visual transformation in short-form video ads.",
    imageUrl: petBrushImg,
    velocitySeries: {
      "24H": [1120, 1155, 1190, 1210, 1240, 1280, 1315, 1345, 1380, 1410, 1435, 1460],
      "7D": [610, 710, 830, 960, 1130, 1320, 1460],
      "30D": [290, 360, 450, 580, 720, 890, 1040, 1190, 1340, 1460],
      "90D": [120, 180, 250, 340, 480, 660, 840, 1060, 1290, 1460],
    },
  },
  {
    id: "magnetic-spice-rack",
    rank: 5,
    name: "Matte Steel Magnetic Fridge Spice & Oil Caddy",
    category: "Kitchen Prep & Storage",
    models: ["ecommerce", "dropshipping", "amazon_reseller"],
    unitCost: 5.1,
    retailPrice: 34.99,
    shippingCost: 4.5,
    dailyOrders: 780,
    searchGrowth7d: 118,
    adCpc: 0.72,
    conversionRate: 3.8,
    saturation: "Low",
    supplierRegion: "CN / US East Warehouse",
    summary:
      "Heavy-duty neodymium magnetic side shelf built for small kitchens and apartment organization. Pairs naturally as a cross-sell with fine-mist oil spray bottles.",
    velocitySeries: {
      "24H": [620, 635, 650, 665, 680, 695, 710, 725, 740, 755, 768, 780],
      "7D": [450, 495, 540, 595, 650, 720, 780],
      "30D": [280, 330, 385, 440, 505, 560, 620, 675, 730, 780],
      "90D": [160, 210, 265, 330, 410, 490, 570, 645, 715, 780],
    },
  },
  {
    id: "saas-ugc-attribution",
    rank: 1,
    name: "Creator & UGC Attribution Copilots for Shopify",
    category: "Shopify Store Optimization",
    models: ["saas", "affiliate_marketing"],
    unitCost: 4.2,
    retailPrice: 79.0,
    shippingCost: 0,
    dailyOrders: 340,
    searchGrowth7d: 214,
    adCpc: 2.15,
    conversionRate: 5.1,
    saturation: "Low",
    supplierRegion: "Cloud Native (Stripe + Shopify App)",
    summary:
      "Automated TikTok/Meta creator link tracking and post-purchase attribution for DTC stores. High B2B willingness to pay with under 3.2% monthly logo churn.",
    velocitySeries: {
      "24H": [255, 265, 272, 280, 288, 295, 304, 312, 320, 328, 334, 340],
      "7D": [155, 180, 210, 242, 275, 310, 340],
      "30D": [90, 115, 140, 170, 205, 235, 265, 295, 318, 340],
      "90D": [45, 68, 92, 120, 155, 190, 230, 270, 305, 340],
    },
  },
  {
    id: "saas-margin-guard",
    rank: 2,
    name: "Real-Time Ad Spend & Landed COGS Margin Guard",
    category: "B2B Inventory & Margin Ops",
    models: ["saas", "affiliate_marketing"],
    unitCost: 3.1,
    retailPrice: 49.0,
    shippingCost: 0,
    dailyOrders: 410,
    searchGrowth7d: 162,
    adCpc: 1.85,
    conversionRate: 4.8,
    saturation: "Low-Medium",
    supplierRegion: "Cloud API / Shopify App Store",
    summary:
      "Syncs Shopify orders, supplier invoices, and ad platform spend to alert store owners the moment a SKU drops below contribution margin targets.",
    velocitySeries: {
      "24H": [315, 322, 330, 338, 346, 355, 365, 374, 384, 392, 402, 410],
      "7D": [225, 248, 276, 305, 338, 375, 410],
      "30D": [135, 160, 190, 220, 252, 288, 320, 352, 382, 410],
      "90D": [70, 95, 125, 160, 198, 240, 285, 330, 372, 410],
    },
  },
  {
    id: "auto-foam-sprayer",
    rank: 5,
    name: "Cordless Electric Auto Foam Sprayer + Microfiber Kit",
    category: "Auto Detailing & Travel",
    models: ["dropshipping", "ecommerce", "amazon_reseller"],
    unitCost: 9.8,
    retailPrice: 48.99,
    shippingCost: 5.4,
    dailyOrders: 1340,
    searchGrowth7d: 189,
    adCpc: 0.74,
    conversionRate: 4.1,
    saturation: "Low-Medium",
    supplierRegion: "US / CN 3PL (5-day dispatch)",
    summary:
      "USB-C pressurized snow-foam car wash cannon that delivers thick studio-grade foam without a hose or pressure washer. Strong visual hook for TikTok and Reels ads.",
    velocitySeries: {
      "24H": [990, 1020, 1060, 1095, 1130, 1165, 1200, 1230, 1260, 1290, 1318, 1340],
      "7D": [610, 720, 845, 970, 1110, 1245, 1340],
      "30D": [310, 390, 480, 590, 720, 860, 1010, 1140, 1250, 1340],
      "90D": [150, 220, 310, 420, 560, 720, 890, 1060, 1210, 1340],
    },
  },
  {
    id: "ceramide-barrier-serum",
    rank: 6,
    name: "Refillable Ceramide Barrier Mist & Glass Serum Pod",
    category: "Clean Beauty & Skincare / Eco Home Refills",
    models: ["ecommerce", "dropshipping", "amazon_reseller", "affiliate_marketing"],
    unitCost: 5.6,
    retailPrice: 38.0,
    shippingCost: 3.8,
    dailyOrders: 1190,
    searchGrowth7d: 168,
    adCpc: 0.89,
    conversionRate: 4.4,
    saturation: "Low",
    supplierRegion: "US / EU Clean Beauty Lab",
    affiliateCommissionPct: 22,
    affiliatePayout: 8.36,
    summary:
      "Fragrance-free peptide and ceramide hydrating mist packaged in refillable UV glass pods. High 60-day subscription reorder rate for D2C beauty and Amazon shoppers.",
    velocitySeries: {
      "24H": [890, 920, 950, 980, 1010, 1040, 1070, 1095, 1120, 1145, 1170, 1190],
      "7D": [580, 660, 750, 860, 980, 1100, 1190],
      "30D": [320, 390, 470, 560, 670, 790, 910, 1020, 1110, 1190],
      "90D": [170, 230, 310, 405, 520, 650, 790, 940, 1075, 1190],
    },
  },
  {
    id: "electrolyte-stick-pack",
    rank: 7,
    name: "Zero-Sugar Hydration + Creatine Travel Stick Pack",
    category: "Functional Wellness & Hydration / Fitness & Longevity",
    models: ["ecommerce", "amazon_reseller", "affiliate_marketing"],
    unitCost: 6.4,
    retailPrice: 42.0,
    shippingCost: 4.1,
    dailyOrders: 1520,
    searchGrowth7d: 205,
    adCpc: 0.92,
    conversionRate: 4.9,
    saturation: "Low-Medium",
    supplierRegion: "US cGMP Facility",
    affiliateCommissionPct: 25,
    affiliatePayout: 10.5,
    summary:
      "30-count single-serve hydration & cognitive recovery sachets. High subscribe-and-save retention across wellness D2C stores, Amazon Prime, and fitness creators.",
    velocitySeries: {
      "24H": [1140, 1175, 1210, 1245, 1280, 1320, 1360, 1395, 1430, 1465, 1495, 1520],
      "7D": [720, 830, 960, 1110, 1260, 1400, 1520],
      "30D": [380, 470, 580, 710, 860, 1010, 1160, 1300, 1420, 1520],
      "90D": [190, 260, 360, 480, 640, 820, 1010, 1200, 1380, 1520],
    },
  },
  {
    id: "eco-cleaning-tablets",
    rank: 8,
    name: "Concentrated Plant-Based Surface & Dish Refill Tabs (60ct)",
    category: "Household & Cleaning Refills / Eco Home",
    models: ["amazon_reseller", "ecommerce"],
    unitCost: 4.1,
    retailPrice: 26.99,
    shippingCost: 3.9,
    dailyOrders: 1610,
    searchGrowth7d: 146,
    adCpc: 0.64,
    conversionRate: 5.2,
    saturation: "Low-Medium",
    supplierRegion: "US Wholesale FBA Ready",
    summary:
      "Dissolvable zero-plastic cleaning refill tablets engineered to pair with glass spray bottles. Lightweight FBA dimensions keep fulfillment fees low with strong repeat purchases.",
    velocitySeries: {
      "24H": [1260, 1295, 1330, 1360, 1395, 1430, 1465, 1495, 1530, 1560, 1588, 1610],
      "7D": [940, 1040, 1150, 1260, 1380, 1500, 1610],
      "30D": [580, 670, 760, 870, 990, 1120, 1250, 1380, 1500, 1610],
      "90D": [320, 410, 520, 640, 790, 950, 1130, 1310, 1470, 1610],
    },
  },
  {
    id: "aff-ai-creator-suite",
    rank: 1,
    name: "AI Voice, Video & Workflow Creator Suite (30% Recurring)",
    category: "AI Workflow & Creator Tools",
    models: ["affiliate_marketing"],
    unitCost: 0,
    retailPrice: 99.0,
    shippingCost: 0,
    dailyOrders: 680,
    searchGrowth7d: 264,
    adCpc: 1.15,
    conversionRate: 6.2,
    saturation: "Low",
    supplierRegion: "PartnerStack · 30% Recurring 12mo",
    affiliateCommissionPct: 30,
    affiliatePayout: 29.7,
    summary:
      "All-in-one AI video dubbing, shorts editing, and voice cloning SaaS paying affiliates 30% recurring monthly commission ($29.70/mo per Pro seat, $356+ 12-month LTV).",
    velocitySeries: {
      "24H": [490, 505, 522, 540, 558, 576, 595, 612, 630, 648, 665, 680],
      "7D": [310, 365, 425, 490, 555, 620, 680],
      "30D": [165, 210, 260, 320, 385, 450, 515, 575, 630, 680],
      "90D": [75, 110, 160, 220, 295, 380, 465, 545, 615, 680],
    },
  },
  {
    id: "aff-shopify-b2b-stack",
    rank: 2,
    name: "Shopify Merchant Launch & B2B Finance Stack ($150 CPA)",
    category: "B2B Finance & E-Commerce Stack",
    models: ["affiliate_marketing"],
    unitCost: 0,
    retailPrice: 150.0,
    shippingCost: 0,
    dailyOrders: 540,
    searchGrowth7d: 192,
    adCpc: 1.45,
    conversionRate: 4.5,
    saturation: "Low-Medium",
    supplierRegion: "Impact.com · $150 Flat CPA",
    affiliateCommissionPct: 100,
    affiliatePayout: 150.0,
    summary:
      "High-ticket B2B merchant referral offer paying $150 per qualified store or business banking activation. Ideal for YouTube tutorials, newsletters, and comparison guides.",
    velocitySeries: {
      "24H": [395, 410, 422, 435, 448, 462, 475, 490, 504, 518, 530, 540],
      "7D": [275, 315, 360, 405, 452, 498, 540],
      "30D": [160, 195, 235, 280, 330, 380, 425, 468, 508, 540],
      "90D": [85, 120, 165, 215, 275, 340, 400, 455, 500, 540],
    },
  },
  {
    id: "aff-peptide-skincare-bundle",
    rank: 3,
    name: "Clinical Peptide Skincare Routine Bundle (22% Commission)",
    category: "Skincare & Beauty Routines",
    models: ["affiliate_marketing"],
    unitCost: 0,
    retailPrice: 115.0,
    shippingCost: 0,
    dailyOrders: 890,
    searchGrowth7d: 184,
    adCpc: 0.78,
    conversionRate: 5.4,
    saturation: "Low-Medium",
    supplierRegion: "TikTok Shop + Impact.com · 22% CPA",
    affiliateCommissionPct: 22,
    affiliatePayout: 25.3,
    summary:
      "3-step dermatologist-backed barrier & peptide kit with $115 average order value and 22% creator commission ($25.30 net payout per checkout).",
    velocitySeries: {
      "24H": [660, 680, 705, 725, 750, 772, 795, 815, 835, 855, 874, 890],
      "7D": [460, 520, 590, 665, 745, 825, 890],
      "30D": [250, 310, 380, 460, 545, 630, 710, 780, 840, 890],
      "90D": [125, 175, 240, 320, 415, 520, 630, 730, 815, 890],
    },
  },
  {
    id: "saas-ai-support-agent",
    rank: 3,
    name: "AI Omnichannel Support & Refund Deflection Desk",
    category: "AI Customer Support & Ops",
    models: ["saas"],
    unitCost: 6.8,
    retailPrice: 99.0,
    shippingCost: 0,
    dailyOrders: 390,
    searchGrowth7d: 238,
    adCpc: 2.35,
    conversionRate: 4.9,
    saturation: "Low",
    supplierRegion: "Cloud Native (Shopify + Stripe)",
    summary:
      "Resolves WISMO tickets, exchanges, and return-to-store-credit workflows automatically inside Shopify & Zendesk, saving merchants 65% of support labor.",
    velocitySeries: {
      "24H": [285, 295, 305, 314, 324, 334, 344, 354, 364, 373, 382, 390],
      "7D": [175, 205, 240, 275, 315, 355, 390],
      "30D": [95, 125, 155, 190, 225, 260, 295, 330, 362, 390],
      "90D": [45, 70, 100, 138, 180, 225, 270, 315, 355, 390],
    },
  },
  {
    id: "saas-local-service-ops",
    rank: 4,
    name: "Local Service SMS Booking & Google Review Engine",
    category: "Local Service Automation",
    models: ["saas"],
    unitCost: 4.5,
    retailPrice: 149.0,
    shippingCost: 0,
    dailyOrders: 275,
    searchGrowth7d: 178,
    adCpc: 2.6,
    conversionRate: 4.2,
    saturation: "Low",
    supplierRegion: "Cloud Native (Stripe + Twilio)",
    summary:
      "Automated missed-call text-back, job scheduling, and 5-star Google review follow-ups for HVAC, detailing, and home-service businesses.",
    velocitySeries: {
      "24H": [205, 212, 218, 225, 232, 238, 245, 252, 258, 264, 270, 275],
      "7D": [135, 155, 178, 202, 228, 252, 275],
      "30D": [80, 98, 118, 140, 165, 190, 215, 238, 258, 275],
      "90D": [40, 60, 82, 108, 138, 170, 202, 232, 255, 275],
    },
  },
  {
    id: "saas-compliance-vault",
    rank: 5,
    name: "Automated Sales Tax, GDPR & Supplier Compliance Vault",
    category: "Compliance & Workflow Micro-SaaS",
    models: ["saas"],
    unitCost: 2.4,
    retailPrice: 69.0,
    shippingCost: 0,
    dailyOrders: 315,
    searchGrowth7d: 154,
    adCpc: 1.95,
    conversionRate: 4.6,
    saturation: "Low",
    supplierRegion: "Cloud Native (Lemon Squeezy MoR)",
    summary:
      "Tracks multi-state nexus thresholds, vendor W-9/compliance docs, and automated audit exports with >95% gross margin and sticky annual renewals.",
    velocitySeries: {
      "24H": [235, 242, 250, 258, 265, 272, 280, 288, 295, 302, 309, 315],
      "7D": [165, 188, 212, 238, 264, 290, 315],
      "30D": [100, 120, 142, 166, 192, 218, 245, 270, 294, 315],
      "90D": [55, 76, 100, 128, 158, 190, 224, 256, 288, 315],
    },
  },
  {
    id: "haircare-mist-brush",
    rank: 9,
    name: "Cordless Ionic Hydro-Mist Styling & Detangling Brush",
    category: "Haircare & Mist Styling",
    models: ["dropshipping", "ecommerce", "amazon_reseller"],
    unitCost: 6.9,
    retailPrice: 39.99,
    shippingCost: 4.2,
    dailyOrders: 1580,
    searchGrowth7d: 224,
    adCpc: 0.71,
    conversionRate: 4.5,
    saturation: "Low-Medium",
    supplierRegion: "US / CN 3PL (5-day dispatch)",
    summary:
      "Ultrasonic micro-mist hairbrush that infuses water or lightweight serums while detangling frizz without heat damage. High before-and-after short-form video conversion.",
    velocitySeries: {
      "24H": [1190, 1225, 1260, 1295, 1330, 1365, 1400, 1435, 1470, 1510, 1545, 1580],
      "7D": [740, 860, 995, 1140, 1290, 1440, 1580],
      "30D": [360, 460, 580, 710, 860, 1020, 1180, 1320, 1460, 1580],
      "90D": [180, 250, 350, 480, 640, 830, 1040, 1240, 1420, 1580],
    },
  },
  {
    id: "beauty-cryo-wand",
    rank: 10,
    name: "Cryo Stainless Facial Roller & LED Sculpting Wand",
    category: "Beauty Tools & Applicators",
    models: ["amazon_reseller", "dropshipping", "ecommerce", "affiliate_marketing"],
    unitCost: 4.8,
    retailPrice: 32.99,
    shippingCost: 3.9,
    dailyOrders: 1310,
    searchGrowth7d: 176,
    adCpc: 0.79,
    conversionRate: 4.2,
    saturation: "Low",
    supplierRegion: "US / EU 3PL Warehouse",
    affiliateCommissionPct: 20,
    affiliatePayout: 6.6,
    summary:
      "Dual-ended medical-grade cryo steel facial contour tool with red-light pulse head. Compact Amazon FBA box size with strong 4.7-star gifting velocity.",
    velocitySeries: {
      "24H": [970, 1005, 1040, 1070, 1105, 1135, 1165, 1195, 1225, 1255, 1285, 1310],
      "7D": [660, 750, 855, 965, 1080, 1200, 1310],
      "30D": [350, 430, 520, 630, 750, 875, 995, 1110, 1215, 1310],
      "90D": [185, 255, 340, 445, 570, 710, 865, 1020, 1170, 1310],
    },
  },
  {
    id: "saas-creator-crm",
    rank: 6,
    name: "Creator Sponsorship Deal-Flow CRM & ROI Attribution",
    category: "Creator Analytics & Attribution",
    models: ["saas", "affiliate_marketing"],
    unitCost: 3.8,
    retailPrice: 89.0,
    shippingCost: 0,
    dailyOrders: 365,
    searchGrowth7d: 208,
    adCpc: 2.05,
    conversionRate: 4.7,
    saturation: "Low",
    supplierRegion: "Cloud Native (Stripe + PartnerStack)",
    affiliateCommissionPct: 30,
    affiliatePayout: 26.7,
    summary:
      "Tracks creator deliverables, automated UTM/promo code revenue attribution, and sponsor invoicing for agencies and D2C brands.",
    velocitySeries: {
      "24H": [275, 282, 290, 298, 306, 314, 322, 330, 340, 348, 356, 365],
      "7D": [180, 205, 232, 265, 298, 332, 365],
      "30D": [105, 130, 158, 190, 224, 258, 290, 318, 342, 365],
      "90D": [50, 75, 105, 140, 180, 222, 265, 305, 338, 365],
    },
  },
];

function buildCustomNicheProduct(
  modelId: BusinessModelId,
  niche: string
): TrendingProduct {
  const cleanNiche = niche.trim();
  const slug = cleanNiche
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  let hash = 0;
  for (let i = 0; i < cleanNiche.length; i++) {
    hash = (hash * 31 + cleanNiche.charCodeAt(i)) >>> 0;
  }

  const isAffiliate = modelId === "affiliate_marketing";
  const isSaas = modelId === "saas";

  const retailPrice = isSaas
    ? 49 + (hash % 4) * 20
    : isAffiliate
    ? 75 + (hash % 5) * 20
    : 29.99 + (hash % 4) * 8;
  const unitCost = isAffiliate
    ? 0
    : isSaas
    ? Number((3.2 + (hash % 4) * 1.1).toFixed(2))
    : Number((retailPrice * 0.22).toFixed(2));
  const shippingCost = isSaas || isAffiliate ? 0 : Number((3.5 + (hash % 3) * 0.8).toFixed(2));
  const dailyOrders = isSaas ? 280 + (hash % 180) : 820 + (hash % 750);
  const growth = 155 + (hash % 95);
  const commissionPct = isAffiliate ? 22 + (hash % 3) * 5 : undefined;
  const payout =
    isAffiliate && commissionPct
      ? Number((retailPrice * (commissionPct / 100)).toFixed(2))
      : undefined;

  const productTitle = isSaas
    ? `${cleanNiche} Workflow & Margin Automation Copilot`
    : isAffiliate
    ? `${cleanNiche} Pro Kit (${commissionPct}% Recurring / CPA Offer)`
    : modelId === "amazon_reseller"
    ? `${cleanNiche} Multi-Pack FBA Top-Velocity Bundle`
    : `Smart ${cleanNiche} Essential Pro Kit`;

  const base = Math.round(dailyOrders * 0.72);
  const step = (dailyOrders - base) / 11;

  return {
    id: `custom-${slug || "niche"}-${modelId}`,
    rank: 1,
    name: productTitle,
    category: cleanNiche,
    models: [modelId],
    unitCost,
    retailPrice: Number(retailPrice.toFixed(2)),
    shippingCost,
    dailyOrders,
    searchGrowth7d: growth,
    adCpc: Number((0.62 + (hash % 7) * 0.14).toFixed(2)),
    conversionRate: Number((3.6 + (hash % 12) * 0.15).toFixed(1)),
    saturation: hash % 2 === 0 ? "Low" : "Low-Medium",
    supplierRegion: isSaas
      ? "Cloud Native (Stripe + App Store)"
      : isAffiliate
      ? `Impact / PartnerStack · ${commissionPct}% Payout`
      : modelId === "dropshipping"
      ? "Zendrop US / Global 3PL (5-day dispatch)"
      : "US / Global Verified Fulfillment",
    affiliateCommissionPct: commissionPct,
    affiliatePayout: payout,
    summary: isSaas
      ? `Niche-calibrated SaaS opportunity solving recurring manual workflows inside ${cleanNiche}, built for high retention and 85%+ gross software margins.`
      : isAffiliate
      ? `Top-converting affiliate offer in ${cleanNiche} paying +$${(payout ?? 20).toFixed(2)} per qualified referral with zero inventory or fulfillment overhead.`
      : `High-velocity breakout product detected across ${cleanNiche} search and short-form social demand, calibrated for ${getModelLabel(modelId)} unit economics.`,
    velocitySeries: {
      "24H": Array.from({ length: 12 }, (_, i) => Math.round(base + step * i)),
      "7D": Array.from({ length: 7 }, (_, i) =>
        Math.round(dailyOrders * 0.52 + ((dailyOrders * 0.48) / 6) * i)
      ),
      "30D": Array.from({ length: 10 }, (_, i) =>
        Math.round(dailyOrders * 0.28 + ((dailyOrders * 0.72) / 9) * i)
      ),
      "90D": Array.from({ length: 10 }, (_, i) =>
        Math.round(dailyOrders * 0.14 + ((dailyOrders * 0.86) / 9) * i)
      ),
    },
  };
}

export function getProductsForModelAndNiche(
  modelId: BusinessModelId,
  niche: string
): TrendingProduct[] {
  const lowerNiche = niche.toLowerCase().trim();
  const nicheTokens = lowerNiche
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3 && !["and", "for", "the", "with", "gear", "tools"].includes(w));

  const modelFiltered = TRENDING_PRODUCTS.filter((p) => p.models.includes(modelId));
  const pool = modelFiltered.length > 0 ? modelFiltered : TRENDING_PRODUCTS;

  const getTokenScore = (p: TrendingProduct): number => {
    const catLower = p.category.toLowerCase();
    const nameLower = p.name.toLowerCase();
    const sumLower = p.summary.toLowerCase();
    const segments = catLower.split("/").map((s) => s.trim());

    let score = 0;

    if (segments.some((seg) => seg === lowerNiche)) {
      score += 220;
    }

    if (
      p.id === "spray-bottle" &&
      (lowerNiche === "" ||
        lowerNiche.includes("spray") ||
        lowerNiche.includes("home & kitchen"))
    ) {
      score += 180;
    }

    for (const token of nicheTokens) {
      if (catLower.includes(token)) score += 45;
      if (nameLower.includes(token)) score += 25;
      if (sumLower.includes(token)) score += 10;
    }

    return score;
  };

  let bestTokenScore = 0;
  for (const p of pool) {
    const ts = getTokenScore(p);
    if (ts > bestTokenScore) bestTokenScore = ts;
  }

  const scored = [...pool].sort((a, b) => {
    const aScore = getTokenScore(a) + (a.models[0] === modelId ? 12 : 0);
    const bScore = getTokenScore(b) + (b.models[0] === modelId ? 12 : 0);
    if (bScore !== aScore) return bScore - aScore;
    return a.rank - b.rank;
  });

  // If the user typed a completely custom niche outside our catalog presets,
  // surface a custom-niche #1 trending product so switching niches always updates meaningfully.
  const finalPool =
    lowerNiche.length >= 3 && bestTokenScore < 35
      ? [buildCustomNicheProduct(modelId, niche), ...scored]
      : scored;

  return finalPool.map((item, index) => ({
    ...item,
    rank: index + 1,
  }));
}

export function getModelLabel(id: BusinessModelId): string {
  return BUSINESS_MODELS.find((m) => m.id === id)?.name ?? "Dropshipping";
}

export function getBestSupplierForProduct(
  modelId: BusinessModelId,
  niche: string,
  product: TrendingProduct
): SupplierMatchResult {
  const cleanNiche = niche.trim() || product.category;
  const lowerNiche = cleanNiche.toLowerCase();

  const physicalGrossProfit = Math.max(
    0,
    product.retailPrice - product.unitCost - product.shippingCost
  );
  const affiliatePayout =
    product.affiliatePayout ??
    Number((product.retailPrice * ((product.affiliateCommissionPct ?? 20) / 100)).toFixed(2));
  const saasNetPerSeat = Math.max(0, product.retailPrice - product.unitCost);

  // ---------------- DROPSHIPPING SUPPLIERS (ZENDROP #1) ----------------
  const zendrop: SupplierProfile = {
    id: "zendrop",
    name: "Zendrop",
    tagline: "US & Global Automated Dropshipping Fulfillment",
    websiteUrl: "https://www.zendrop.com",
    region: "US / CN Warehouses",
    dispatchSpeed: "5–8 day US delivery",
    moq: "1 unit (No MOQ)",
    fulfillmentType: "1-Click Shopify Auto-Fulfill",
    highlights: [
      "Native Shopify order sync & tracking auto-push",
      "Custom branding & thank-you inserts available",
      "US 3PL stock options for viral home, beauty, pet & auto SKUs",
    ],
    matchReason: `Best overall supplier match for Dropshipping in "${cleanNiche}". Zendrop carries fast-moving "${product.name}" inventory with 1-unit MOQ and automated Shopify fulfillment so you never hold stock.`,
    estimatedUnitCostNote: `Est. sourced cost ~$${product.unitCost.toFixed(2)} + $${product.shippingCost.toFixed(2)} tracked US packet`,
    estimatedProfitNote: `~$${physicalGrossProfit.toFixed(2)} gross profit / order before ads`,
  };

  const autods: SupplierProfile = {
    id: "autods",
    name: "AutoDS",
    tagline: "Multi-Warehouse Sourcing & Price-Monitor Automation",
    websiteUrl: "https://www.autods.com",
    region: "US / EU / CN Network",
    dispatchSpeed: "4–9 day tracked",
    moq: "1 unit (No MOQ)",
    fulfillmentType: "Automated Inventory & Price Sync",
    highlights: [
      "24/7 supplier stock and cost-change protection",
      "Supports private supplier quotes as order volume scales",
      "Direct push to Shopify drafts with variant mapping",
    ],
    matchReason: `Strong backup automation supplier for "${cleanNiche}" when scaling ad spend above 50 orders/day.`,
    estimatedUnitCostNote: `Comparable ~$${product.unitCost.toFixed(2)}–$${(product.unitCost + 0.5).toFixed(2)} landed cost`,
    estimatedProfitNote: `~$${Math.max(0, physicalGrossProfit - 0.5).toFixed(2)} gross profit / order`,
  };

  const spocket: SupplierProfile = {
    id: "spocket",
    name: "Spocket",
    tagline: "Vetted US & European Dropshipping Suppliers",
    websiteUrl: "https://www.spocket.co",
    region: "United States & EU",
    dispatchSpeed: "2–5 day domestic",
    moq: "1 unit (Sample orders ready)",
    fulfillmentType: "Branded Invoicing & Local 3PL",
    highlights: [
      "Fast 2–5 day domestic shipping for higher repeat LTV",
      "Pre-vetted US/EU manufacturers with lower refund rates",
      "Neutral branded packing slips for Shopify stores",
    ],
    matchReason: `Ideal domestic backup for "${cleanNiche}" if you want sub-5-day US/EU shipping speeds.`,
    estimatedUnitCostNote: `Higher unit cost (~$${(product.unitCost * 1.25).toFixed(2)}) with fast local delivery`,
    estimatedProfitNote: `~$${Math.max(0, product.retailPrice - product.unitCost * 1.25 - product.shippingCost).toFixed(2)} gross profit / order`,
  };

  const cjdropshipping: SupplierProfile = {
    id: "cjdropshipping",
    name: "CJdropshipping",
    tagline: "Factory-Direct Sourcing & Custom Bundle Kitting",
    websiteUrl: "https://cjdropshipping.com",
    region: "Shenzhen / US East & West 3PL",
    dispatchSpeed: "6–10 days (CJPacket)",
    moq: "1 unit (Custom kitting at 50+)",
    fulfillmentType: "Sourcing Agent + 3PL Warehousing",
    highlights: [
      "Lowest factory-direct COGS on electronics & hardware",
      "Free sourcing request for custom multi-pack bundles",
      "US warehouse pre-stocking once SKU clears 30 orders/day",
    ],
    matchReason: `Factory-direct backup for "${product.name}" in "${cleanNiche}" when optimizing unit COGS.`,
    estimatedUnitCostNote: `Factory-direct potential ~$${Math.max(1.5, product.unitCost * 0.88).toFixed(2)}/unit`,
    estimatedProfitNote: `~$${(product.retailPrice - Math.max(1.5, product.unitCost * 0.88) - product.shippingCost).toFixed(2)} gross profit / order`,
  };

  // ---------------- E-COMMERCE D2C SUPPLIERS & 3PL ----------------
  const alibaba: SupplierProfile = {
    id: "alibaba",
    name: "Alibaba Trade Assurance",
    tagline: "Verified OEM/ODM Private Label Manufacturers",
    websiteUrl: "https://www.alibaba.com",
    region: "Global OEM Factories",
    dispatchSpeed: "10–18 day air / 25–35 day sea",
    moq: "100–300 units (Custom logo)",
    fulfillmentType: "Private Label Bulk + 3PL Inbound",
    highlights: [
      "Custom molds, embossed packaging, and proprietary finishes",
      "Escrow payment protection via Trade Assurance",
      "Drops unit COGS 30%–45% below dropshipping rates",
    ],
    matchReason: `Best manufacturer source for E-Commerce brands building private-label ownership of "${product.name}" in "${cleanNiche}".`,
    estimatedUnitCostNote: `Bulk OEM target ~$${Math.max(1.2, product.unitCost * 0.65).toFixed(2)}/unit at 300+ MOQ`,
    estimatedProfitNote: `~$${(product.retailPrice - Math.max(1.2, product.unitCost * 0.65) - product.shippingCost).toFixed(2)} gross profit / unit`,
  };

  const supliful: SupplierProfile = {
    id: "supliful",
    name: "Supliful",
    tagline: "On-Demand US Supplement, Skincare & Wellness Manufacturing",
    websiteUrl: "https://supliful.com",
    region: "United States (FDA-Registered)",
    dispatchSpeed: "3–6 day US brand dispatch",
    moq: "1 unit (On-demand label printing)",
    fulfillmentType: "Shopify Private-Label Auto-Fulfill",
    highlights: [
      "Launch branded wellness, hydration & clean skincare with zero inventory risk",
      "FDA-registered US cGMP manufacturing & compliance labels",
      "Direct Shopify app fulfillment with your custom brand packaging",
    ],
    matchReason: `Best zero-inventory private-label partner for "${cleanNiche}" D2C brands launching consumables or skincare.`,
    estimatedUnitCostNote: `On-demand branded COGS ~$${(product.unitCost * 1.1).toFixed(2)}/unit`,
    estimatedProfitNote: `~$${Math.max(0, product.retailPrice - product.unitCost * 1.1 - product.shippingCost).toFixed(2)} gross profit / order`,
  };

  const faire: SupplierProfile = {
    id: "faire",
    name: "Faire Wholesale",
    tagline: "Curated Branded Wholesale & Low-MOQ Retail Supply",
    websiteUrl: "https://www.faire.com",
    region: "US / UK / EU Makers",
    dispatchSpeed: "3–6 day wholesale",
    moq: "$100–$250 opening order",
    fulfillmentType: "Net-60 Terms & Verified Wholesale",
    highlights: [
      "Net-60 payment terms for qualified retail & Amazon accounts",
      "Authentic brand invoices suitable for marketplace gating",
      "Low opening minimums on clean beauty, home, and pet lines",
    ],
    matchReason: `Top wholesale supplier match for "${cleanNiche}" with verifiable brand invoices and fast domestic restocks.`,
    estimatedUnitCostNote: `Wholesale 45%–55% off MSRP with Net-60 terms`,
    estimatedProfitNote: `~$${Math.max(0, product.retailPrice * 0.5 - product.shippingCost).toFixed(2)} spread / unit`,
  };

  const shipbob: SupplierProfile = {
    id: "shipbob",
    name: "ShipBob 3PL",
    tagline: "Distributed 2-Day D2C Fulfillment Network",
    websiteUrl: "https://www.shipbob.com",
    region: "US / CA / UK / EU Hubs",
    dispatchSpeed: "2-day ground coverage",
    moq: "Brand inventory inbound",
    fulfillmentType: "2-Day Pick, Pack & Shopify Sync",
    highlights: [
      "Splits inventory across regional hubs for 2-day delivery",
      "Real-time Shopify stock sync and automated returns portal",
      "Negotiated USPS/UPS carrier discounts for heavy SKUs",
    ],
    matchReason: `Best fulfillment partner for scaling "${cleanNiche}" D2C brands moving inventory from factory to 2-day delivery.`,
    estimatedUnitCostNote: `Pick & pack ~$3.25–$4.50/order + discounted carrier rates`,
    estimatedProfitNote: `Saves ~18% shipping cost at 500+ orders/mo`,
  };

  // ---------------- AMAZON RESELLER FBA DISTRIBUTORS ----------------
  const topdawg: SupplierProfile = {
    id: "topdawg",
    name: "TopDawg Wholesale",
    tagline: "US-Based Wholesale & Amazon FBA Prep Distributors",
    websiteUrl: "https://www.topdawg.com",
    region: "United States",
    dispatchSpeed: "2–5 day US dispatch",
    moq: "No high wholesale minimums",
    fulfillmentType: "FBA Prep & Wholesale Direct",
    highlights: [
      "500,000+ US-stocked SKUs across home, pet, and electronics",
      "UPC barcode & FNSKU-ready wholesale feeds",
      "Fast restock turnaround to avoid Amazon Buy-Box stockouts",
    ],
    matchReason: `Best Amazon Reseller distributor for "${cleanNiche}" — supplies US-stocked "${product.name}" variants with fast FBA replenishment.`,
    estimatedUnitCostNote: `Wholesale spread targets 28%–42% net FBA margin`,
    estimatedProfitNote: `~$${Math.max(0, product.retailPrice * 0.34).toFixed(2)} est. FBA net profit / unit`,
  };

  const wholesaleCentral: SupplierProfile = {
    id: "wholesalecentral",
    name: "Wholesale Central",
    tagline: "Direct US Liquidation & Authorized Brand Distributors",
    websiteUrl: "https://www.wholesalecentral.com",
    region: "North America",
    dispatchSpeed: "3–7 day freight/parcel",
    moq: "Case-pack (12–48 units)",
    fulfillmentType: "Authorized Distributor Invoices",
    highlights: [
      "Direct distributor relationships without middleman markups",
      "Case-pack quantities tailored for Amazon FBA test batches",
      "Category coverage across kitchen, office, and pet goods",
    ],
    matchReason: `Strong backup wholesale directory for "${cleanNiche}" resellers sourcing case-pack test batches.`,
    estimatedUnitCostNote: `Case-pack wholesale pricing ~$${(product.unitCost * 1.2).toFixed(2)}–$${(product.unitCost * 1.5).toFixed(2)}`,
    estimatedProfitNote: `~$${Math.max(0, product.retailPrice * 0.3).toFixed(2)} est. FBA net profit / unit`,
  };

  // ---------------- AFFILIATE MARKETING PROGRAMS & PROFIT ----------------
  const partnerStack: SupplierProfile = {
    id: "partnerstack",
    name: "PartnerStack",
    tagline: "Highest-Paying Recurring AI & B2B SaaS Affiliate Network",
    websiteUrl: "https://partnerstack.com",
    region: "Global B2B & AI SaaS",
    dispatchSpeed: "Monthly automated Stripe/PayPal payouts",
    moq: "20%–35% Recurring MRR",
    fulfillmentType: "12-Month Recurring Cookie & Sub-ID Sync",
    highlights: [
      "Pays 20%–35% recurring monthly commissions on AI & creator tools",
      "Zero inventory, refunds, or customer support overhead",
      "Built-in performance tiers and bonus bounties as referrals scale",
    ],
    matchReason: `Best Affiliate Program for "${cleanNiche}" — promotes "${product.name}" with $${affiliatePayout.toFixed(2)}/sale recurring profit and zero fulfillment cost.`,
    estimatedUnitCostNote: `$0 COGS · ${product.affiliateCommissionPct ?? 30}% recurring payout`,
    estimatedProfitNote: `+$${affiliatePayout.toFixed(2)} profit / sale ($${Math.round(affiliatePayout * 100).toLocaleString()} per 100 sales)`,
  };

  const impact: SupplierProfile = {
    id: "impact",
    name: "Impact.com",
    tagline: "Direct High-Ticket Brand & B2B Affiliate Programs",
    websiteUrl: "https://impact.com",
    region: "Global Direct Brands",
    dispatchSpeed: "Net-30 direct bank/PayPal payout",
    moq: "$25–$150 CPA or 15%–40% RevShare",
    fulfillmentType: "30–60 Day Attribution & API Tracking",
    highlights: [
      "Direct contracts with Shopify, Canva, remote gear & clean beauty brands",
      "30-to-60-day attribution windows vs 24h marketplace cookies",
      "Real-time sub-ID tracking for TikTok, YouTube & SEO funnels",
    ],
    matchReason: `Top Affiliate Program match for "${cleanNiche}" — earns +$${affiliatePayout.toFixed(2)} net commission per conversion on "${product.name}".`,
    estimatedUnitCostNote: `$0 COGS · High-ticket CPA / RevShare`,
    estimatedProfitNote: `+$${affiliatePayout.toFixed(2)} profit / referral ($${Math.round(affiliatePayout * 50).toLocaleString()} per 50 conversions)`,
  };

  const amazonAssociates: SupplierProfile = {
    id: "amazon-associates",
    name: "Amazon Associates",
    tagline: "Creator Connections + Prime Cart Affiliate Program",
    websiteUrl: "https://affiliate-program.amazon.com",
    region: "Global Marketplaces",
    dispatchSpeed: "Monthly direct deposit (Net-60)",
    moq: "Up to 15%–22% Creator Bonus",
    fulfillmentType: "Prime Cart Attribution + Bonus Campaigns",
    highlights: [
      "Highest cold-traffic checkout conversion rate due to Amazon Prime trust",
      "Creator Connections adds 10%–20% boosted brand commissions on trending SKUs",
      "Earns commission across the shopper's entire 24h Amazon cart",
    ],
    matchReason: `Best Affiliate Program for physical "${cleanNiche}" finds like "${product.name}" — monetizes viral short-form demos with Prime checkout conversion.`,
    estimatedUnitCostNote: `$0 COGS · 3%–10% base + 10%–20% Creator Connections`,
    estimatedProfitNote: `+$${affiliatePayout.toFixed(2)} est. payout / order (zero ad or COGS risk)`,
  };

  const tiktokShopAffiliate: SupplierProfile = {
    id: "tiktok-shop-affiliate",
    name: "TikTok Shop Affiliate",
    tagline: "In-App Video Checkout with 15%–30% Open Commissions",
    websiteUrl: "https://shop.tiktok.com",
    region: "US / UK / SEA Creator Shop",
    dispatchSpeed: "Fast 7–15 day post-delivery payout",
    moq: "15%–30% Direct Commission + Free Samples",
    fulfillmentType: "Native Yellow-Basket In-App Checkout",
    highlights: [
      "Sellers ship free product samples directly to affiliates",
      "Zero external website needed — buyers check out inside TikTok",
      "15%–30% open-collab commissions on viral home, beauty & fitness items",
    ],
    matchReason: `Top backup affiliate channel for "${cleanNiche}" short-form creators demonstrating "${product.name}" in-app.`,
    estimatedUnitCostNote: `$0 COGS · Free sample eligibility`,
    estimatedProfitNote: `+$${(product.retailPrice * 0.2).toFixed(2)} profit / video order at 20% rate`,
  };

  // ---------------- SAAS MONETIZATION & DISTRIBUTION ----------------
  const shopifyAppPartner: SupplierProfile = {
    id: "shopify-partners",
    name: "Shopify App Store",
    tagline: "Built-In Merchant Discovery + Stripe Billing Infrastructure",
    websiteUrl: "https://www.shopify.com/partners",
    region: "Global Cloud / App Store",
    dispatchSpeed: "Bi-weekly merchant payouts",
    moq: `~$${product.unitCost.toFixed(2)}/seat cloud COGS`,
    fulfillmentType: "Shopify Billing API + Embedded App",
    highlights: [
      "High-intent organic merchant traffic searching Shopify App Store",
      "0% revenue share on first $1M ARR via Shopify App Store registration",
      "Native recurring subscription billing & usage charges",
    ],
    matchReason: `Best distribution & billing stack for SaaS founders launching "${product.name}" in "${cleanNiche}".`,
    estimatedUnitCostNote: `~$${product.unitCost.toFixed(2)}/seat cloud & LLM COGS (~${Math.round((saasNetPerSeat / Math.max(1, product.retailPrice)) * 100)}% gross margin)`,
    estimatedProfitNote: `+$${saasNetPerSeat.toFixed(2)}/mo profit per seat ($${Math.round(saasNetPerSeat * 100).toLocaleString()}/mo at 100 seats)`,
  };

  const lemonSqueezy: SupplierProfile = {
    id: "lemon-squeezy",
    name: "Lemon Squeezy",
    tagline: "Stripe Merchant of Record · Global VAT, Tax & License Keys",
    websiteUrl: "https://www.lemonsqueezy.com",
    region: "Global 130+ Countries",
    dispatchSpeed: "Bi-weekly global bank payouts",
    moq: "5% + $0.50 all-in MoR fee",
    fulfillmentType: "Global VAT/Sales Tax + Built-in Affiliates",
    highlights: [
      "Handles global VAT/GST/sales tax compliance automatically as Merchant of Record",
      "Built-in affiliate program engine so creators promote your SaaS day 1",
      "Instant license keys, usage metering & dunning recovery",
    ],
    matchReason: `Best monetization stack for "${cleanNiche}" B2B/micro-SaaS products selling globally without tax compliance overhead.`,
    estimatedUnitCostNote: `5% + $0.50 MoR fee + ~$${product.unitCost.toFixed(2)} infra COGS`,
    estimatedProfitNote: `+$${(saasNetPerSeat * 0.94).toFixed(2)}/mo net per seat after MoR & infra`,
  };

  const appSumo: SupplierProfile = {
    id: "appsumo",
    name: "AppSumo",
    tagline: "Rapid Early-Adopter SaaS Distribution Marketplace",
    websiteUrl: "https://sell.appsumo.com",
    region: "Global Prosumer & SMB",
    dispatchSpeed: "7–14 day campaign launch",
    moq: "$0 upfront ad spend",
    fulfillmentType: "Marketplace Launch + Review Engine",
    highlights: [
      "Drives first 500–2,000 paying users & verified social proof",
      "Zero upfront ad spend — marketplace distributes to 1M+ buyers",
      "Ideal for validating B2B micro-SaaS positioning fast",
    ],
    matchReason: `Strong launchpad partner for "${cleanNiche}" SaaS products needing fast initial user traction.`,
    estimatedUnitCostNote: `Zero upfront CAC; net revenue share on launch cohorts`,
    estimatedProfitNote: `Fast $15k–$45k initial cashflow + user feedback`,
  };

  if (modelId === "dropshipping") {
    const isTechHardware =
      lowerNiche.includes("desk") ||
      lowerNiche.includes("tech") ||
      lowerNiche.includes("ergonomic") ||
      product.id === "led-desk-bar";
    return {
      sectionBadge: "Verified Dropshipping Supplier · Basic & Premium",
      sectionTitle: "Best Dropshipping Supplier Match",
      sectionSubtitlePrefix:
        "Ventory is your live market intelligence platform — source",
      metricLabels: {
        speed: "Dispatch & Delivery",
        moq: "Minimum Order (MOQ)",
        integration: "Fulfillment Sync",
      },
      primary: zendrop,
      alternatives: isTechHardware ? [cjdropshipping, autods] : [autods, spocket],
    };
  }

  if (modelId === "ecommerce") {
    const isConsumableOrBeauty =
      lowerNiche.includes("beauty") ||
      lowerNiche.includes("skin") ||
      lowerNiche.includes("wellness") ||
      lowerNiche.includes("hydration");
    const isRefillOrBoutique = lowerNiche.includes("refill") || lowerNiche.includes("eco");
    return {
      sectionBadge: "Verified Manufacturer & 3PL · Basic & Premium",
      sectionTitle: "Best Brand Manufacturer & 3PL Match",
      sectionSubtitlePrefix:
        "Ventory is your live market intelligence platform — manufacture & fulfill",
      metricLabels: {
        speed: "Production & Dispatch",
        moq: "Private-Label MOQ",
        integration: "Fulfillment Model",
      },
      primary: isConsumableOrBeauty ? supliful : isRefillOrBoutique ? faire : alibaba,
      alternatives: isConsumableOrBeauty
        ? [alibaba, shipbob]
        : isRefillOrBoutique
        ? [alibaba, shipbob]
        : [shipbob, faire],
    };
  }

  if (modelId === "amazon_reseller") {
    const isRetailBoutique =
      lowerNiche.includes("beauty") ||
      lowerNiche.includes("clean") ||
      lowerNiche.includes("pet");
    return {
      sectionBadge: "Verified Wholesale & FBA Source · Basic & Premium",
      sectionTitle: "Best Wholesale & FBA Distributor",
      sectionSubtitlePrefix:
        "Ventory is your live market intelligence platform — source wholesale stock for",
      metricLabels: {
        speed: "FBA Restock Speed",
        moq: "Case-Pack MOQ",
        integration: "Invoice & FBA Readiness",
      },
      primary: isRetailBoutique ? faire : topdawg,
      alternatives: isRetailBoutique
        ? [topdawg, wholesaleCentral]
        : [faire, wholesaleCentral],
    };
  }

  if (modelId === "affiliate_marketing") {
    const isRecurringSoftware =
      lowerNiche.includes("ai") ||
      lowerNiche.includes("creator") ||
      lowerNiche.includes("saas") ||
      product.id === "aff-ai-creator-suite" ||
      product.id === "saas-ugc-attribution" ||
      product.id === "saas-margin-guard";
    const isB2BHighTicket =
      lowerNiche.includes("b2b") ||
      lowerNiche.includes("finance") ||
      lowerNiche.includes("stack") ||
      lowerNiche.includes("workspace") ||
      product.id === "aff-shopify-b2b-stack";

    return {
      sectionBadge: "Best Affiliate Program & Profit · Basic & Premium",
      sectionTitle: "Best Affiliate Program & Payout Match",
      sectionSubtitlePrefix:
        "Ventory surfaces the highest-converting affiliate offer and payout partner for",
      metricLabels: {
        speed: "Payout Schedule",
        moq: "Commission Rate / CPA",
        integration: "Attribution & Tracking",
      },
      primary: isRecurringSoftware
        ? partnerStack
        : isB2BHighTicket
        ? impact
        : amazonAssociates,
      alternatives: isRecurringSoftware
        ? [impact, tiktokShopAffiliate]
        : isB2BHighTicket
        ? [partnerStack, amazonAssociates]
        : [tiktokShopAffiliate, impact],
    };
  }

  // SaaS
  const isComplianceOrMicro =
    lowerNiche.includes("compliance") ||
    lowerNiche.includes("local") ||
    lowerNiche.includes("ai") ||
    product.id === "saas-compliance-vault" ||
    product.id === "saas-local-service-ops";

  return {
    sectionBadge: "Best SaaS Distribution & Monetization · Basic & Premium",
    sectionTitle: "Best SaaS Distribution & Billing Stack",
    sectionSubtitlePrefix:
      "Ventory matches your SaaS concept with the highest-margin distribution & billing partners for",
    metricLabels: {
      speed: "Payout Cadence",
      moq: "Cost / Fee Structure",
      integration: "Billing & Distribution",
    },
    primary: isComplianceOrMicro ? lemonSqueezy : shopifyAppPartner,
    alternatives: isComplianceOrMicro
      ? [partnerStack, appSumo]
      : [lemonSqueezy, partnerStack],
  };
}


