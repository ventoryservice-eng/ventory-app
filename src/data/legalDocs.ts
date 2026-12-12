export type LegalDocId =
  | "terms"
  | "privacy"
  | "disclaimer"
  | "refund"
  | "acceptable_use"
  | "contact";

export interface LegalSectionItem {
  heading: string;
  body: string[];
}

export interface LegalDocumentContent {
  id: LegalDocId;
  tabLabel: string;
  title: string;
  purpose: string;
  lastUpdated: string;
  sections: LegalSectionItem[];
}

export const MARKET_DISCLAIMER_TEXT =
  "This platform provides market data, analysis, trends, and informational insights for educational and informational purposes only. Information may be delayed, incomplete, inaccurate, or change without notice. Nothing on this platform constitutes financial, investment, legal, or tax advice, nor a recommendation to buy, sell, or hold any financial asset. Users are responsible for their own decisions.";

export const LEGAL_DOCUMENTS: Record<LegalDocId, LegalDocumentContent> = {
  terms: {
    id: "terms",
    tabLabel: "Terms of Service",
    title: "Terms of Service",
    purpose: "Rules users agree to when using Ventory software and market intelligence.",
    lastUpdated: "December 1, 2026",
    sections: [
      {
        heading: "1. Agreement to Terms & Eligibility",
        body: [
          "By creating a Ventory account, accessing the Free Trial preview, or subscribing to a paid plan, you agree to be bound by these Terms of Service, our Privacy Policy, Refund & Cancellation Policy, Acceptable Use Policy, and Market Information Disclaimer.",
          "You must be legally capable of forming a binding agreement in your jurisdiction (or act with documented parent/guardian involvement and authorization where required) to verify payment details and purchase paid subscriptions.",
        ],
      },
      {
        heading: "2. License & Permitted Software Use",
        body: [
          "Ventory grants you a limited, non-exclusive, non-transferable, revocable license to access the web dashboard, AI market trend briefs, profit calculators, and partner recommendations strictly for your own internal commercial research and store planning.",
          "All software code, visual interfaces, curated product datasets, and generated documentation remain the proprietary property of Ventory.",
        ],
      },
      {
        heading: "3. Subscription Rules, Pricing & Renewals",
        body: [
          "Ventory offers a 3-day Free Trial with no credit card required that unlocks the tools of your selected plan (Starter $9.99/month, Basic $24.99/month, or Premium $49.99/month). After the 3-day trial ends, a verified payment method is required to continue using paid plan tools.",
          "If you add a credit card for a chosen plan, no charge occurs until the 3-day trial concludes, after which your subscription renews monthly at the selected plan price unless canceled before renewal.",
        ],
      },
      {
        heading: "4. Suspension & Termination",
        body: [
          "Ventory reserves the right to suspend or permanently terminate your account and access to the platform immediately, with or without prior notice, for serious abuse, repeated rate-limit circumvention, fraudulent payment activity, nonpayment, or violations of these Terms or the Acceptable Use Policy.",
          "You may stop using Ventory and delete your workspace data at any time through the Privacy & Data Controls panel.",
        ],
      },
      {
        heading: "5. Limitation of Liability",
        body: [
          "Ventory is provided on an 'as-is' and 'as-available' basis. To the fullest extent permitted by applicable law, Ventory disclaims all implied warranties and is not liable for indirect, incidental, lost-profit, inventory, ad-spend, or business interruption losses arising from your reliance on platform insights.",
        ],
      },
    ],
  },
  privacy: {
    id: "privacy",
    tabLabel: "Privacy Policy",
    title: "Privacy Policy & Data Handling",
    purpose: "Explains what personal information Ventory collects, stores, protects, exports, and deletes.",
    lastUpdated: "December 1, 2026",
    sections: [
      {
        heading: "1. Personal Information We Collect",
        body: [
          "Account & Identity Data: When you sign up with Google (accounts.google.com), Firebase Authentication provides your verified email address, display name, and unique user ID (UID) so your workspace stays protected across sessions.",
          "Workspace & Usage Data: We store your selected business model, target niches, active plan tier, saved unit-economics profit calculations, optional connected Shopify storefront domain, and the timestamp when you accepted these terms.",
          "Payment Card Metadata Only: When you verify a credit card, cardholder details are validated in memory and immediately discarded—Ventory NEVER stores full credit card numbers (PAN) or CVC/CVV codes in our database. Only your card brand (e.g., Visa) and last 4 digits are saved to indicate verified billing status.",
        ],
      },
      {
        heading: "2. How User Data Is Stored & Processed",
        body: [
          "Your workspace profile and saved profit scenarios are stored in Google Cloud Firestore under strict owner-only, email-verified security rules so no other user can list, read, or modify your data.",
          "When you request an AI Market Trend Brief or ask the AI Analyst a question, your selected business model, niche, product name, and question are transmitted securely from our server to the Gemini API to generate live insights.",
        ],
      },
      {
        heading: "3. Data Sharing",
        body: [
          "We do not sell, rent, or trade your personal information to third-party data brokers or advertisers. Data is processed only by essential infrastructure providers (Firebase/Google Cloud for authentication & storage, Gemini API for live analysis, Shopify API only if you connect your store, and payment processors once connected).",
        ],
      },
      {
        heading: "4. How to Export & Delete Your Data",
        body: [
          "Data Export: Signed-in users can export a complete machine-readable JSON copy of their workspace profile and saved profit calculations at any time using the 'Export My Data (JSON)' button in the Contact & Data Controls tab.",
          "Data Deletion: Signed-in users can permanently delete their workspace document and all saved calculations directly inside the Contact & Data Controls tab, or email ventoryservice@gmail.com for full account deletion assistance.",
        ],
      },
    ],
  },
  disclaimer: {
    id: "disclaimer",
    tabLabel: "Disclaimer",
    title: "Market Information Disclaimer",
    purpose: "Clarifies that predictions, AI market analysis, and profit estimates are not guarantees.",
    lastUpdated: "December 1, 2026",
    sections: [
      {
        heading: "Market Information Disclaimer",
        body: [
          MARKET_DISCLAIMER_TEXT,
        ],
      },
      {
        heading: "No Guarantee of Commercial Results or Earnings",
        body: [
          "Product velocity charts, 7-day search growth percentages, estimated unit costs, affiliate commission payouts, SaaS seat margins, and AI Market Trend Briefs reflect historical snapshots, third-party estimates, and probabilistic modeling—not guaranteed future sales or net profits.",
          "Actual e-commerce, dropshipping, Amazon FBA, affiliate, and SaaS results depend on ad creative performance, supplier inventory availability, shipping times, platform policy compliance, taxes, and customer demand.",
        ],
      },
      {
        heading: "Third-Party Suppliers & Programs",
        body: [
          "Ventory is an independent market intelligence software platform—not a product supplier, fulfillment warehouse, or affiliate network. Links to third-party partners (such as Zendrop, AutoDS, Spocket, Alibaba, TopDawg, PartnerStack, Impact.com, Lemon Squeezy, or Shopify) are provided for convenience; you are responsible for reviewing each partner's terms, product quality, and compliance before transacting.",
        ],
      },
    ],
  },
  refund: {
    id: "refund",
    tabLabel: "Refund & Cancellation",
    title: "Refund & Cancellation Policy",
    purpose: "Explains free trials, subscription pricing, automatic renewals, cancellations, and refunds.",
    lastUpdated: "December 1, 2026",
    sections: [
      {
        heading: "1. 3-Day Free Trial (No Credit Card Required)",
        body: [
          "No-Card Free Trial: You can explore your selected plan's features (live trending products, AI market analysis, profit calculator, Shopify sync, and matched supplier/partner tools for Basic and Premium) for 3 days without entering a credit card. Zero charges occur during or after a no-card trial.",
          "Ongoing Subscription Activation: If you choose to add a credit card for Starter ($9.99/mo), Basic ($24.99/mo), or Premium ($49.99/mo), you are billed $0.00 during the 3-day trial window.",
        ],
      },
      {
        heading: "2. Automatic Renewal & Billing Cycle",
        body: [
          "After the 3-day trial concludes on a card-verified plan, your subscription automatically renews every 30 days at the rate of your chosen plan (Starter $9.99/mo, Basic $24.99/mo, or Premium $49.99/mo) unless canceled prior to renewal.",
        ],
      },
      {
        heading: "3. How to Cancel",
        body: [
          "You may cancel your subscription at any time before the end of your 3-day trial to avoid any initial charge, or before your next monthly renewal date to stop future billing. Upon cancellation, your paid plan access continues through the end of the current paid billing period.",
        ],
      },
      {
        heading: "4. Refund Eligibility",
        body: [
          "If you were billed in error, experienced a verified technical outage preventing access, or request a refund within 7 days of an initial charge without excessive automated export usage, contact ventoryservice@gmail.com with your account Gmail address and invoice timestamp for review.",
          "Partial-month refunds for unused mid-cycle days after cancellation are generally not issued unless required by applicable local consumer protection law.",
        ],
      },
    ],
  },
  acceptable_use: {
    id: "acceptable_use",
    tabLabel: "Acceptable Use",
    title: "Acceptable Use Policy",
    purpose: "Prohibits abuse, illegal activity, misuse, and attempts to damage or overload Ventory.",
    lastUpdated: "December 1, 2026",
    sections: [
      {
        heading: "1. Prohibited Abuse & Security Interference",
        body: [
          "You may not attempt to bypass authentication, probe or exploit Firestore security rules, circumvent subscription feature gates, reverse engineer backend endpoints, or inject malicious scripts or payloads.",
          "Automated scraping, headless bot hammering, credential sharing across multiple commercial organizations, or intentional attempts to exhaust AI API rate quotas or degrade service availability are strictly prohibited.",
        ],
      },
      {
        heading: "2. Illegal Goods & Prohibited Niches",
        body: [
          "You may not use Ventory, its AI prompts, or Shopify draft exports to research, source, market, or distribute counterfeit goods, stolen property, controlled substances, weapons, deceptive financial schemes, or products violating intellectual property or consumer safety laws.",
        ],
      },
      {
        heading: "3. Enforcement",
        body: [
          "Violations of this Acceptable Use Policy may result in immediate account suspension or permanent termination under Section 4 of the Terms of Service without refund.",
        ],
      },
    ],
  },
  contact: {
    id: "contact",
    tabLabel: "Contact & Data",
    title: "Contact, Support & Data Controls",
    purpose: "Reach Ventory support or export and delete your stored workspace data directly.",
    lastUpdated: "December 1, 2026",
    sections: [
      {
        heading: "1. Support, Billing & Legal Inquiries",
        body: [
          "General Support, Billing & Refund Requests: ventoryservice@gmail.com",
          "Privacy, Data Export & Deletion Requests: ventoryservice@gmail.com",
          "Billing & Account Verification: Please include your signed-in Google account email and approximate transaction date when contacting support regarding subscription cancellations, refunds, or data requests. Support inquiries are reviewed within 2 business days.",
        ],
      },
    ],
  },
};

export const LEGAL_DOC_ORDER: LegalDocId[] = [
  "terms",
  "privacy",
  "disclaimer",
  "refund",
  "acceptable_use",
  "contact",
];
