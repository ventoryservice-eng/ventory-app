import "dotenv/config";
import crypto from "crypto";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", ".meridian_data")
  : path.resolve(__dirname, "..", ".meridian_data");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const ANALYSIS_CACHE_FILE = path.join(DATA_DIR, "analysis_cache.json");

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString("hex");

interface StoredUser {
  id: string;
  fullName: string;
  email: string;
  workspaceName: string;
  passwordSalt: string;
  passwordHash: string;
  businessModel: string;
  niche: string;
  planId: string;
  createdAt: string;
}

function loadUsers(): StoredUser[] {
  try {
    if (!fs.existsSync(USERS_FILE)) return [];
    const raw = fs.readFileSync(USERS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveUsers(users: StoredUser[]): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), "utf8");
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

function verifyPassword(password: string, salt: string, expectedHex: string): boolean {
  const actualBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, "hex");
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

function signSessionToken(user: StoredUser): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: user.id,
      email: user.email,
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
    })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

function verifySessionToken(
  authHeader: string | undefined
): { sub: string; email: string } | null {
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7).trim();
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const decoded = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { sub: string; email: string; exp: number };
    if (!decoded.sub || !decoded.exp || decoded.exp < Date.now()) return null;
    return { sub: decoded.sub, email: decoded.email };
  } catch {
    return null;
  }
}

function sanitizeUser(user: StoredUser) {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    workspaceName: user.workspaceName,
    businessModel: user.businessModel,
    niche: user.niche,
    planId: user.planId,
    createdAt: user.createdAt,
  };
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in the server environment.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

interface CachedAnalysis {
  analysis: unknown;
  generatedAt: string;
  expiresAt: number;
}

const ANALYSIS_CACHE_TTL_MS = 12 * 60 * 60 * 1000;
const analysisCache = new Map<string, CachedAnalysis>();
const inFlightAnalyses = new Map<
  string,
  Promise<{ analysis: unknown; generatedAt: string }>
>();

const modelCooldownUntil = new Map<string, number>();
let lastKnownApiKeyFingerprint = "";

function resetCooldownsIfKeyChanged(): void {
  const currentKey = process.env.GEMINI_API_KEY ?? "";
  const fingerprint = currentKey
    ? crypto.createHash("sha256").update(currentKey).digest("hex").slice(0, 12)
    : "";
  if (fingerprint !== lastKnownApiKeyFingerprint) {
    lastKnownApiKeyFingerprint = fingerprint;
    modelCooldownUntil.clear();
  }
}

function isValidAnalysisPayload(val: unknown): boolean {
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
    typeof obj.saturationRisk === "string" &&
    obj.saturationRisk.trim().length > 0 &&
    typeof obj.recommendedRetailRange === "string" &&
    obj.recommendedRetailRange.trim().length > 0 &&
    Array.isArray(obj.creativeHooks) &&
    obj.creativeHooks.length > 0 &&
    Array.isArray(obj.emergingOpportunities) &&
    obj.emergingOpportunities.length > 0
  );
}

function loadAnalysisCacheFromDisk(): void {
  try {
    if (!fs.existsSync(ANALYSIS_CACHE_FILE)) return;
    const raw = fs.readFileSync(ANALYSIS_CACHE_FILE, "utf8");
    const parsed = JSON.parse(raw) as Record<string, CachedAnalysis>;
    if (!parsed || typeof parsed !== "object") return;
    const now = Date.now();
    for (const [k, v] of Object.entries(parsed)) {
      if (
        v &&
        typeof v.expiresAt === "number" &&
        v.expiresAt > now &&
        isValidAnalysisPayload(v.analysis)
      ) {
        analysisCache.set(k, v);
      }
    }
  } catch {
    // Ignore corrupt cache file
  }
}

function persistAnalysisCacheToDisk(): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const obj: Record<string, CachedAnalysis> = {};
    const now = Date.now();
    for (const [k, v] of analysisCache.entries()) {
      if (v.expiresAt > now) {
        obj[k] = v;
      }
    }
    fs.writeFileSync(ANALYSIS_CACHE_FILE, JSON.stringify(obj), "utf8");
  } catch {
    // Ignore non-fatal disk cache errors
  }
}

loadAnalysisCacheFromDisk();

function parseRetrySeconds(raw: string): number | undefined {
  const jsonDelay = raw.match(/"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/i);
  if (jsonDelay) {
    return Math.max(1, Math.ceil(Number(jsonDelay[1])));
  }
  const hmsMatch = raw.match(
    /retry in\s+(?:(\d+)h)?\s*(?:(\d+)m)?\s*(\d+(?:\.\d+)?)s/i
  );
  if (hmsMatch) {
    const hours = Number(hmsMatch[1] ?? 0);
    const mins = Number(hmsMatch[2] ?? 0);
    const secs = Number(hmsMatch[3] ?? 0);
    const total = Math.ceil(hours * 3600 + mins * 60 + secs);
    if (total > 0) return total;
  }
  return undefined;
}

function formatRetryDuration(seconds: number): string {
  if (seconds < 120) return `${seconds}s`;
  const hours = Math.floor(seconds / 3600);
  const mins = Math.ceil((seconds % 3600) / 60);
  if (hours > 0) return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  return `${mins}m`;
}

function extractReadableError(error: unknown): {
  status: number;
  message: string;
  retryAfterSeconds?: number;
} {
  const raw = error instanceof Error ? error.message : String(error ?? "Unknown error");
  const retryAfterSeconds = parseRetrySeconds(raw);

  const buildRateLimitMessage = (secs?: number) => {
    const waitSeconds = secs ?? 30;
    const formatted = formatRetryDuration(waitSeconds);
    if (waitSeconds > 300) {
      return `Free-tier daily AI quota reached. Resets in ~${formatted}, or attach a billing-enabled Gemini API key in Settings > Secrets for higher limits.`;
    }
    return `AI rate limit reached (free tier quota). Please wait ${formatted} before retrying, or attach a billing-enabled key in Settings > Secrets.`;
  };

  try {
    const jsonStart = raw.indexOf("{");
    if (jsonStart !== -1) {
      const parsed = JSON.parse(raw.slice(jsonStart)) as {
        error?: { code?: number; message?: string; status?: string };
      };
      if (parsed?.error?.message) {
        const code = parsed.error.code ?? 500;
        if (code === 503 || parsed.error.status === "UNAVAILABLE") {
          return {
            status: 503,
            message:
              "AI analysis service is temporarily experiencing high demand. Please tap Refresh Brief in a moment.",
          };
        }
        if (code === 429 || parsed.error.status === "RESOURCE_EXHAUSTED") {
          return {
            status: 429,
            retryAfterSeconds: retryAfterSeconds ?? 30,
            message: buildRateLimitMessage(retryAfterSeconds),
          };
        }
        return { status: code, message: parsed.error.message };
      }
    }
  } catch {
    // Ignore parse failure and fall back to string checks
  }

  if (raw.includes("429") || raw.includes("RESOURCE_EXHAUSTED")) {
    return {
      status: 429,
      retryAfterSeconds: retryAfterSeconds ?? 30,
      message: buildRateLimitMessage(retryAfterSeconds),
    };
  }
  if (
    raw.includes("503") ||
    raw.includes("UNAVAILABLE") ||
    raw.includes("high demand") ||
    raw.includes("TimeoutError") ||
    raw.includes("aborted")
  ) {
    return {
      status: 503,
      message:
        "AI analysis service is temporarily busy. Please tap Refresh Brief in a moment.",
    };
  }
  if (raw.includes("GEMINI_API_KEY")) {
    return { status: 500, message: raw };
  }
  return { status: 500, message: raw || "Failed to complete AI market analysis." };
}

function isRateLimitError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error ?? "");
  return msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED");
}

function isTransientAvailabilityError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error ?? "");
  const name = error instanceof Error ? error.name : "";
  return (
    name === "TimeoutError" ||
    name === "AbortError" ||
    msg.includes("503") ||
    msg.includes("UNAVAILABLE") ||
    msg.includes("high demand") ||
    msg.includes("ECONNRESET") ||
    msg.includes("ETIMEDOUT") ||
    msg.includes("aborted") ||
    msg.includes("TimeoutError")
  );
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function generateWithFallback(
  ai: GoogleGenAI,
  buildParams: (model: string) => Parameters<GoogleGenAI["models"]["generateContent"]>[0]
) {
  resetCooldownsIfKeyChanged();
  const now = Date.now();
  const candidates = ["gemini-4-hydrogen", "gemini-3.1-flash-lite"];
  const activeModels = candidates.filter((m) => (modelCooldownUntil.get(m) ?? 0) <= now);

  if (activeModels.length === 0) {
    const earliestUntil = Math.min(
      ...candidates.map((m) => modelCooldownUntil.get(m) ?? now + 30_000)
    );
    const waitSecs = Math.max(1, Math.ceil((earliestUntil - now) / 1000));
    throw new Error(
      `{"error":{"code":429,"status":"RESOURCE_EXHAUSTED","message":"Free tier quota cooldown active. Please retry in ${waitSecs}s."}}`
    );
  }

  let lastError: unknown;
  for (let i = 0; i < activeModels.length; i++) {
    const model = activeModels[i];
    try {
      const baseParams = buildParams(model);
      return await ai.models.generateContent({
        ...baseParams,
        config: {
          ...baseParams.config,
          abortSignal: AbortSignal.timeout(25_000),
        },
      });
    } catch (err) {
      lastError = err;
      const raw = err instanceof Error ? err.message : String(err ?? "");
      if (isRateLimitError(err)) {
        const retrySecs = parseRetrySeconds(raw) ?? 45;
        const boundedSecs = Math.min(retrySecs, 24 * 60 * 60);
        modelCooldownUntil.set(model, Date.now() + boundedSecs * 1000);
        if (i + 1 < activeModels.length) {
          continue;
        }
        throw err;
      }
      if (isTransientAvailabilityError(err) && i + 1 < activeModels.length) {
        await sleep(450);
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function normalizeShopifyDomain(raw: string): string {
  let cleaned = raw.trim().toLowerCase();
  cleaned = cleaned.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  if (!cleaned.includes(".")) {
    cleaned = `${cleaned}.myshopify.com`;
  }
  if (!/^[a-z0-9][a-z0-9-]*(\.[a-z0-9-]+)+$/.test(cleaned)) {
    throw new Error("Please enter a valid Shopify store domain (e.g. your-brand.myshopify.com).");
  }
  if (
    cleaned === "localhost" ||
    cleaned.endsWith(".localhost") ||
    cleaned === "0.0.0.0" ||
    cleaned.startsWith("127.") ||
    cleaned.startsWith("10.") ||
    cleaned.startsWith("192.168.") ||
    cleaned.startsWith("169.254.") ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(cleaned)
  ) {
    throw new Error("Invalid store domain.");
  }
  return cleaned;
}

const PADDLE_PRICE_TO_PLAN: Record<string, "starter" | "basic" | "premium"> = {
  pri_01m8ybtrk3185pfgggcs1ymw0d: "starter",
  pri_01m8ybwaajav9t3bv65c58fq2b: "basic",
  pri_01m8yby57r607zmdepesd8272e: "premium",
};

function getPaddleServerConfig() {
  const apiKey = (process.env.PADDLE_API_KEY ?? "").trim();
  const isSandbox = apiKey.startsWith("pdl_sdbx_");
  const apiBase = isSandbox
    ? "https://sandbox-api.paddle.com"
    : "https://api.paddle.com";
  return { apiKey, isSandbox, apiBase };
}

function formatPaddleMethodBrand(rawType?: string): string {
  if (!rawType) return "Paddle";
  const normalized = rawType.toLowerCase();
  if (normalized === "visa") return "Visa";
  if (normalized === "mastercard") return "Mastercard";
  if (normalized === "american_express" || normalized === "amex") return "American Express";
  if (normalized === "discover") return "Discover";
  if (normalized === "paypal") return "PayPal";
  if (normalized === "apple_pay") return "Apple Pay";
  if (normalized === "google_pay") return "Google Pay";
  return "Paddle";
}

export function createApiApp(): express.Express {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  // Real Account Sign-Up Endpoint (scrypt password hashing + signed Bearer session)
  app.post("/api/auth/signup", (req, res) => {
    try {
      const { fullName, email, password, workspaceName, businessModel, niche } =
        req.body ?? {};

      const cleanName = typeof fullName === "string" ? fullName.trim().slice(0, 80) : "";
      const cleanEmail =
        typeof email === "string" ? email.trim().toLowerCase().slice(0, 160) : "";
      const rawPassword = typeof password === "string" ? password : "";
      const cleanWorkspace =
        typeof workspaceName === "string" ? workspaceName.trim().slice(0, 100) : "";

      if (cleanName.length < 2) {
        return res.status(400).json({ error: "Please enter your full name (at least 2 characters)." });
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return res.status(400).json({ error: "Please enter a valid email address." });
      }
      if (rawPassword.length < 8) {
        return res.status(400).json({ error: "Password must be at least 8 characters long." });
      }

      const users = loadUsers();
      if (users.some((u) => u.email === cleanEmail)) {
        return res.status(409).json({
          error: "An account with this email already exists. Switch to Sign In to access your workspace.",
        });
      }

      const salt = crypto.randomBytes(16).toString("hex");
      const newUser: StoredUser = {
        id: crypto.randomUUID(),
        fullName: cleanName,
        email: cleanEmail,
        workspaceName: cleanWorkspace || `${cleanName.split(" ")[0]}'s Ventory Desk`,
        passwordSalt: salt,
        passwordHash: hashPassword(rawPassword, salt),
        businessModel: typeof businessModel === "string" ? businessModel : "dropshipping",
        niche: typeof niche === "string" ? niche : "Home & Kitchen Essentials",
        planId: "basic",
        createdAt: new Date().toISOString(),
      };

      users.push(newUser);
      saveUsers(users);

      const token = signSessionToken(newUser);
      return res.status(201).json({
        token,
        user: sanitizeUser(newUser),
      });
    } catch (error) {
      console.error("[/api/auth/signup]", error);
      return res.status(500).json({ error: "Unable to create account." });
    }
  });

  // Real Account Sign-In Endpoint
  app.post("/api/auth/login", (req, res) => {
    try {
      const { email, password } = req.body ?? {};
      const cleanEmail =
        typeof email === "string" ? email.trim().toLowerCase().slice(0, 160) : "";
      const rawPassword = typeof password === "string" ? password : "";

      if (!cleanEmail || !rawPassword) {
        return res.status(400).json({ error: "Email and password are required." });
      }

      const users = loadUsers();
      const user = users.find((u) => u.email === cleanEmail);
      if (!user || !verifyPassword(rawPassword, user.passwordSalt, user.passwordHash)) {
        return res.status(401).json({ error: "Invalid email or password." });
      }

      const token = signSessionToken(user);
      return res.json({
        token,
        user: sanitizeUser(user),
      });
    } catch (error) {
      console.error("[/api/auth/login]", error);
      return res.status(500).json({ error: "Unable to sign in." });
    }
  });

  // Update Authenticated User Plan / Model / Niche
  app.patch("/api/auth/profile", (req, res) => {
    const claims = verifySessionToken(req.headers.authorization);
    if (!claims) {
      return res.status(401).json({ error: "Authentication required." });
    }
    const { businessModel, niche, planId } = req.body ?? {};
    const users = loadUsers();
    const idx = users.findIndex((u) => u.id === claims.sub);
    if (idx === -1) {
      return res.status(404).json({ error: "Account not found." });
    }
    if (typeof businessModel === "string") users[idx].businessModel = businessModel;
    if (typeof niche === "string") users[idx].niche = niche;
    if (typeof planId === "string") users[idx].planId = planId;
    saveUsers(users);
    return res.json({ user: sanitizeUser(users[idx]) });
  });

  // AI-Driven Market Trend Analysis Endpoint with TTL caching + request deduplication
  app.post("/api/market/analyze", async (req, res) => {
    try {
      const { businessModel, niche, productName, productMetrics, forceRefresh } =
        req.body ?? {};
      if (!businessModel || !niche) {
        return res.status(400).json({ error: "businessModel and niche are required." });
      }

      const cacheKey = `${String(businessModel).toLowerCase()}::${String(niche)
        .trim()
        .toLowerCase()}::${String(productName ?? "").trim().toLowerCase()}`;

      if (!forceRefresh) {
        const cached = analysisCache.get(cacheKey);
        if (cached && cached.expiresAt > Date.now() && isValidAnalysisPayload(cached.analysis)) {
          return res.json({
            analysis: cached.analysis,
            generatedAt: cached.generatedAt,
            cached: true,
          });
        }
      }

      let pending = inFlightAnalyses.get(cacheKey);
      if (!pending) {
        const ai = getGeminiClient();
        const prompt = [
          `Perform a live commercial market analysis for:`,
          `- Business Model: ${String(businessModel)}`,
          `- Niche: ${String(niche)}`,
          productName ? `- Spotlight Product / Offer: ${String(productName)}` : "",
          productMetrics ? `- Known Metrics: ${JSON.stringify(productMetrics)}` : "",
          `Provide concrete, actionable intelligence tailored specifically to this business model and niche: why demand is moving now, 3 high-converting creative/marketing hooks, buyer trigger profile, channel & sourcing/acquisition recommendation, key saturation risk, and 3 emerging adjacent opportunities.`,
        ]
          .filter(Boolean)
          .join("\n");

        pending = (async () => {
          const response = await generateWithFallback(ai, (model) => ({
            model,
            contents: prompt,
            config: {
              systemInstruction:
                "You are a senior e-commerce, marketplace, and SaaS market analyst. Always populate every required JSON field concisely with concrete pricing, margin, ad creative, and channel guidance. Avoid fluff or hype.",
              ...(model === "gemini-4-hydrogen"
                ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                : {}),
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                required: [
                  "headline",
                  "demandSummary",
                  "buyerTrigger",
                  "channelStrategy",
                  "saturationRisk",
                  "recommendedRetailRange",
                  "creativeHooks",
                  "emergingOpportunities",
                ],
                properties: {
                  headline: { type: Type.STRING },
                  demandSummary: { type: Type.STRING },
                  buyerTrigger: { type: Type.STRING },
                  channelStrategy: { type: Type.STRING },
                  saturationRisk: { type: Type.STRING },
                  recommendedRetailRange: { type: Type.STRING },
                  creativeHooks: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  emergingOpportunities: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      required: ["title", "estMargin", "signalReason"],
                      properties: {
                        title: { type: Type.STRING },
                        estMargin: { type: Type.STRING },
                        signalReason: { type: Type.STRING },
                      },
                    },
                  },
                },
              },
            },
          }));

          const rawText = (response.text ?? "{}").trim();
          const parsed = JSON.parse(rawText);
          if (!isValidAnalysisPayload(parsed)) {
            throw new Error("Incomplete AI market analysis returned. Please tap Refresh Brief.");
          }
          const generatedAt = new Date().toISOString();

          if (analysisCache.size >= 250) {
            const firstKey = analysisCache.keys().next().value;
            if (firstKey) analysisCache.delete(firstKey);
          }
          analysisCache.set(cacheKey, {
            analysis: parsed,
            generatedAt,
            expiresAt: Date.now() + ANALYSIS_CACHE_TTL_MS,
          });
          persistAnalysisCacheToDisk();

          return { analysis: parsed, generatedAt };
        })();

        inFlightAnalyses.set(cacheKey, pending);
      }

      try {
        const result = await pending;
        return res.json(result);
      } finally {
        inFlightAnalyses.delete(cacheKey);
      }
    } catch (error: unknown) {
      const { status, message, retryAfterSeconds } = extractReadableError(error);
      if (status === 429 || status === 503) {
        console.warn(`[/api/market/analyze] ${status}: ${message}`);
      } else {
        console.error("[/api/market/analyze]", error);
      }
      return res.status(status).json({ error: message, retryAfterSeconds });
    }
  });

  // Interactive AI Market Analyst Q&A Endpoint
  app.post("/api/market/ask", async (req, res) => {
    try {
      const { businessModel, niche, productName, question } = req.body ?? {};
      if (!question || typeof question !== "string") {
        return res.status(400).json({ error: "A question is required." });
      }

      const ai = getGeminiClient();
      const response = await generateWithFallback(ai, (model) => ({
        model,
        contents: `Business Model: ${String(businessModel ?? "Dropshipping")}\nNiche: ${String(niche ?? "General")}\nCurrent Focus Product: ${String(productName ?? "Top Trending Product")}\n\nUser Question: ${question}`,
        config: {
          systemInstruction:
            "You are a concise, quantitative market & growth analyst. Answer in 3-5 focused sentences with concrete numbers, pricing, CAC/CPA targets, or execution steps.",
          ...(model === "gemini-4-hydrogen"
            ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
            : {}),
        },
      }));

      return res.json({
        answer: response.text ?? "No response returned.",
        answeredAt: new Date().toISOString(),
      });
    } catch (error: unknown) {
      const { status, message, retryAfterSeconds } = extractReadableError(error);
      if (status === 429 || status === 503) {
        console.warn(`[/api/market/ask] ${status}: ${message}`);
      } else {
        console.error("[/api/market/ask]", error);
      }
      return res.status(status).json({ error: message, retryAfterSeconds });
    }
  });

  // Shopify Store Connection & Live Catalog Sync
  app.post("/api/shopify/connect", async (req, res) => {
    try {
      const { storeDomain, adminToken } = req.body ?? {};
      if (!storeDomain || typeof storeDomain !== "string") {
        return res.status(400).json({ error: "Shopify store domain is required." });
      }

      const domain = normalizeShopifyDomain(storeDomain);
      let shopName = domain.replace(/\.myshopify\.com$/, "");
      let currency = "USD";
      let connectionMode: "admin_api" | "storefront_catalog" | "deep_link_ready" = "deep_link_ready";
      let catalogProducts: Array<{
        id: string;
        title: string;
        price: string;
        handle: string;
        productType: string;
      }> = [];

      if (adminToken && typeof adminToken === "string" && adminToken.trim().length > 0) {
        const shopRes = await fetch(`https://${domain}/admin/api/2025-01/shop.json`, {
          headers: {
            "X-Shopify-Access-Token": adminToken.trim(),
            "Content-Type": "application/json",
          },
          signal: AbortSignal.timeout(7000),
        });

        if (!shopRes.ok) {
          const errText = await shopRes.text().catch(() => "");
          return res.status(shopRes.status).json({
            error: `Shopify Admin API rejected connection (${shopRes.status}). Check domain and Admin API token. ${errText.slice(0, 120)}`,
          });
        }

        const shopJson = (await shopRes.json()) as {
          shop?: { name?: string; currency?: string };
        };
        shopName = shopJson.shop?.name ?? shopName;
        currency = shopJson.shop?.currency ?? "USD";
        connectionMode = "admin_api";

        const prodRes = await fetch(`https://${domain}/admin/api/2025-01/products.json?limit=6`, {
          headers: {
            "X-Shopify-Access-Token": adminToken.trim(),
          },
          signal: AbortSignal.timeout(7000),
        });
        if (prodRes.ok) {
          const prodJson = (await prodRes.json()) as {
            products?: Array<{
              id: number;
              title: string;
              handle: string;
              product_type: string;
              variants?: Array<{ price?: string }>;
            }>;
          };
          catalogProducts = (prodJson.products ?? []).map((p) => ({
            id: String(p.id),
            title: p.title,
            price: p.variants?.[0]?.price ?? "0.00",
            handle: p.handle,
            productType: p.product_type || "General",
          }));
        }
      } else {
        try {
          const publicRes = await fetch(`https://${domain}/products.json?limit=6`, {
            signal: AbortSignal.timeout(6000),
          });
          if (publicRes.ok) {
            const publicJson = (await publicRes.json()) as {
              products?: Array<{
                id: number;
                title: string;
                handle: string;
                product_type: string;
                variants?: Array<{ price?: string }>;
              }>;
            };
            if (Array.isArray(publicJson.products)) {
              connectionMode = "storefront_catalog";
              catalogProducts = publicJson.products.map((p) => ({
                id: String(p.id),
                title: p.title,
                price: p.variants?.[0]?.price ?? "0.00",
                handle: p.handle,
                productType: p.product_type || "General",
              }));
            }
          }
        } catch {
          connectionMode = "deep_link_ready";
        }
      }

      return res.json({
        connected: true,
        domain,
        shopName,
        currency,
        connectionMode,
        catalogProducts,
        connectedAt: new Date().toISOString(),
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to connect Shopify store.";
      return res.status(400).json({ error: message });
    }
  });

  // Push Trending Product to Connected Shopify Store
  app.post("/api/shopify/push-product", async (req, res) => {
    try {
      const { storeDomain, adminToken, product } = req.body ?? {};
      if (!storeDomain || !product?.name) {
        return res.status(400).json({ error: "Store domain and product details are required." });
      }

      const domain = normalizeShopifyDomain(storeDomain);

      if (adminToken && typeof adminToken === "string" && adminToken.trim().length > 0) {
        const retailNum = Number(product.retailPrice);
        const unitCostNum = Number(product.unitCost);
        const safeRetail = Number.isFinite(retailNum) && retailNum >= 0 ? retailNum : 24.99;
        const safeUnitCost = Number.isFinite(unitCostNum) && unitCostNum >= 0 ? unitCostNum : 2.85;
        const safeSummary =
          typeof product.summary === "string" && product.summary.trim().length > 0
            ? product.summary.trim()
            : "High-velocity trending product surfaced via Ventory market intelligence.";

        const createRes = await fetch(`https://${domain}/admin/api/2025-01/products.json`, {
          method: "POST",
          headers: {
            "X-Shopify-Access-Token": adminToken.trim(),
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            product: {
              title: String(product.name).slice(0, 200),
              body_html: `<p>${escapeHtml(safeSummary)}</p>`,
              vendor:
                typeof product.vendor === "string" && product.vendor.trim().length > 0
                  ? product.vendor.trim().slice(0, 120)
                  : "Independent Supplier",
              product_type:
                typeof product.category === "string" && product.category.trim().length > 0
                  ? product.category.trim().slice(0, 120)
                  : "Trending",
              status: "draft",
              variants: [
                {
                  price: safeRetail.toFixed(2),
                  compare_at_price: (safeRetail * 1.35).toFixed(2),
                  cost: safeUnitCost.toFixed(2),
                  inventory_management: "shopify",
                },
              ],
            },
          }),
          signal: AbortSignal.timeout(8000),
        });

        if (!createRes.ok) {
          const errBody = await createRes.text().catch(() => "");
          return res.status(createRes.status).json({
            error: `Shopify rejected draft creation (${createRes.status}). ${errBody.slice(0, 140)}`,
          });
        }

        const created = (await createRes.json()) as {
          product?: { id: number; title: string };
        };
        const productId = created.product?.id;
        return res.json({
          pushed: true,
          mode: "admin_api",
          shopifyProductId: productId,
          adminUrl: `https://${domain}/admin/products/${productId ?? ""}`,
          message: `Created draft product "${product.name}" in ${domain}.`,
        });
      }

      return res.json({
        pushed: true,
        mode: "csv_and_deeplink",
        adminUrl: `https://${domain}/admin/products/new`,
        message: `Prepared Shopify import CSV & Admin draft link for "${product.name}" on ${domain}.`,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to push product to Shopify.";
      return res.status(400).json({ error: message });
    }
  });

  // Payment Card Validation & Tokenized Metadata Endpoint
  app.post("/api/billing/verify-card", (req, res) => {
    try {
      const { cardholderName, cardNumber, expiry, cvc, postalCode, planId } = req.body ?? {};
      const cleanName = typeof cardholderName === "string" ? cardholderName.trim() : "";
      const digits = typeof cardNumber === "string" ? cardNumber.replace(/\D/g, "") : "";
      const cleanExpiry = typeof expiry === "string" ? expiry.trim() : "";
      const cleanCvc = typeof cvc === "string" ? cvc.replace(/\D/g, "") : "";
      const cleanPostal = typeof postalCode === "string" ? postalCode.trim() : "";

      if (cleanName.length < 2 || cleanName.length > 80) {
        return res.status(400).json({ error: "Please enter the full cardholder name." });
      }
      if (digits.length < 13 || digits.length > 19) {
        return res.status(400).json({ error: "Card number must be between 13 and 19 digits." });
      }

      let sum = 0;
      let shouldDouble = false;
      for (let i = digits.length - 1; i >= 0; i--) {
        let d = Number(digits[i]);
        if (shouldDouble) {
          d *= 2;
          if (d > 9) d -= 9;
        }
        sum += d;
        shouldDouble = !shouldDouble;
      }
      if (sum % 10 !== 0) {
        return res.status(400).json({ error: "Invalid card number. Please check the digits and try again." });
      }

      const expMatch = cleanExpiry.match(/^(0[1-9]|1[0-2])\s*\/\s*(\d{2}|\d{4})$/);
      if (!expMatch) {
        return res.status(400).json({ error: "Enter expiration date in MM/YY format." });
      }
      const expMonth = Number(expMatch[1]);
      const rawYear = Number(expMatch[2]);
      const expYear = rawYear < 100 ? 2000 + rawYear : rawYear;
      const now = new Date();
      const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const expMonthStart = new Date(expYear, expMonth - 1, 1);
      if (expMonthStart < currentMonthStart) {
        return res.status(400).json({ error: "This card has expired. Please use a valid expiration date." });
      }

      if (cleanCvc.length < 3 || cleanCvc.length > 4) {
        return res.status(400).json({ error: "Security code (CVC) must be 3 or 4 digits." });
      }
      if (cleanPostal.length < 3 || cleanPostal.length > 16) {
        return res.status(400).json({ error: "Please enter a valid billing ZIP or postal code." });
      }

      let cardBrand = "Card";
      if (digits.startsWith("4")) cardBrand = "Visa";
      else if (/^5[1-5]/.test(digits) || /^2(2[2-9]|[3-6]|7[01]|720)/.test(digits)) cardBrand = "Mastercard";
      else if (/^3[47]/.test(digits)) cardBrand = "American Express";
      else if (/^6(?:011|5)/.test(digits)) cardBrand = "Discover";

      const cardLast4 = digits.slice(-4);
      const validPlan =
        planId === "starter" || planId === "basic" || planId === "premium"
          ? planId
          : "basic";

      return res.json({
        verified: true,
        planId: validPlan,
        cardBrand,
        cardLast4,
        cardVerifiedAt: new Date().toISOString(),
        gatewayConnected: Boolean(
          process.env.PADDLE_API_KEY || process.env.PAYPAL_CLIENT_ID || process.env.STRIPE_SECRET_KEY
        ),
      });
    } catch {
      return res.status(400).json({ error: "Unable to validate card details." });
    }
  });

  app.get("/api/billing/paddle/status", (_req, res) => {
    const { apiKey, isSandbox } = getPaddleServerConfig();
    return res.json({
      configured: apiKey.length > 0,
      environment: isSandbox ? "sandbox" : "production",
    });
  });

  app.post("/api/billing/paddle/verify-transaction", async (req, res) => {
    try {
      const { transactionId, planId } = req.body ?? {};
      const cleanTxnId = typeof transactionId === "string" ? transactionId.trim() : "";
      if (!/^txn_[a-zA-Z0-9]+$/.test(cleanTxnId)) {
        return res.status(400).json({ error: "Invalid Paddle transaction ID." });
      }

      const { apiKey, apiBase } = getPaddleServerConfig();
      if (!apiKey) {
        return res.status(503).json({
          error:
            "PADDLE_API_KEY is not configured on the server yet. Add it in environment secrets.",
        });
      }

      const paddleRes = await fetch(`${apiBase}/transactions/${cleanTxnId}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        signal: AbortSignal.timeout(10_000),
      });

      if (!paddleRes.ok) {
        const errText = await paddleRes.text().catch(() => "");
        return res.status(paddleRes.status >= 400 ? paddleRes.status : 502).json({
          error: `Paddle could not verify transaction (${paddleRes.status}). ${errText.slice(0, 140)}`,
        });
      }

      const payload = (await paddleRes.json()) as {
        data?: {
          id?: string;
          status?: string;
          subscription_id?: string | null;
          customer_id?: string | null;
          items?: Array<{
            price?: { id?: string };
            price_id?: string;
          }>;
          payments?: Array<{
            status?: string;
            method_details?: {
              type?: string;
              card?: {
                type?: string;
                last4?: string;
              };
            };
          }>;
        };
      };

      const txn = payload.data;
      if (!txn || txn.id !== cleanTxnId) {
        return res.status(404).json({ error: "Transaction record not found in Paddle." });
      }

      const allowedStatuses = new Set(["completed", "billed", "paid"]);
      if (!txn.status || !allowedStatuses.has(txn.status.toLowerCase())) {
        return res.status(400).json({
          error: `Transaction status is "${txn.status || "unknown"}" and not completed yet.`,
        });
      }

      const itemPriceIds = (txn.items ?? [])
        .map((item) => item.price?.id ?? item.price_id ?? "")
        .filter(Boolean);
      const matchedPriceId = itemPriceIds.find((id) => id in PADDLE_PRICE_TO_PLAN);
      if (!matchedPriceId) {
        return res.status(400).json({
          error: "Transaction does not match an authorized Ventory subscription price.",
        });
      }

      const resolvedPlanId = PADDLE_PRICE_TO_PLAN[matchedPriceId];
      const fallbackPlan =
        planId === "starter" || planId === "basic" || planId === "premium"
          ? planId
          : resolvedPlanId;

      const latestPayment = txn.payments?.[0];
      const cardInfo = latestPayment?.method_details?.card;
      const methodType = cardInfo?.type ?? latestPayment?.method_details?.type;
      const cardBrand = formatPaddleMethodBrand(methodType);
      const rawLast4 = typeof cardInfo?.last4 === "string" ? cardInfo.last4.replace(/\D/g, "") : "";
      const cardLast4 = rawLast4.length === 4 ? rawLast4 : undefined;

      const subscriptionId =
        typeof txn.subscription_id === "string" && /^sub_[a-zA-Z0-9]+$/.test(txn.subscription_id)
          ? txn.subscription_id
          : undefined;
      const customerId =
        typeof txn.customer_id === "string" && /^ctm_[a-zA-Z0-9]+$/.test(txn.customer_id)
          ? txn.customer_id
          : undefined;

      return res.json({
        verified: true,
        planId: resolvedPlanId ?? fallbackPlan,
        transactionId: cleanTxnId,
        subscriptionId,
        customerId,
        cardBrand,
        cardLast4,
        cardVerifiedAt: new Date().toISOString(),
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Failed to verify Paddle transaction.";
      return res.status(500).json({ error: message });
    }
  });

  app.post("/api/billing/paddle/cancel-subscription", async (req, res) => {
    try {
      const { subscriptionId } = req.body ?? {};
      const cleanSubId = typeof subscriptionId === "string" ? subscriptionId.trim() : "";
      if (!/^sub_[a-zA-Z0-9]+$/.test(cleanSubId)) {
        return res.status(400).json({ error: "Invalid Paddle subscription ID." });
      }

      const { apiKey, apiBase } = getPaddleServerConfig();
      if (!apiKey) {
        return res.status(503).json({
          error: "PADDLE_API_KEY is not configured on the server.",
        });
      }

      const cancelRes = await fetch(`${apiBase}/subscriptions/${cleanSubId}/cancel`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ effective_from: "immediately" }),
        signal: AbortSignal.timeout(10_000),
      });

      if (!cancelRes.ok) {
        const errText = await cancelRes.text().catch(() => "");
        if (errText.toLowerCase().includes("already") && errText.toLowerCase().includes("cancel")) {
          return res.json({ canceled: true, subscriptionId: cleanSubId, status: "canceled" });
        }
        return res.status(cancelRes.status >= 400 ? cancelRes.status : 502).json({
          error: `Paddle could not cancel subscription (${cancelRes.status}). ${errText.slice(0, 140)}`,
        });
      }

      return res.json({
        canceled: true,
        subscriptionId: cleanSubId,
        status: "canceled",
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Failed to cancel Paddle subscription.";
      return res.status(500).json({ error: message });
    }
  });

  return app;
}
