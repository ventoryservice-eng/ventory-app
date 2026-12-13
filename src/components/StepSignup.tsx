import React, { useEffect, useState } from "react";
import { signInWithPopup, signInWithRedirect, type User } from "firebase/auth";
import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";
import { getModelLabel } from "../data/marketData";
import { auth, googleProvider } from "../firebase";
import {
  canUseRedirectAuth,
  formatAuthErrorMessage,
  savePendingGoogleAuth,
  shouldFallbackToRedirect,
} from "../services/authHelpers";
import type { BusinessModelId, PlanId } from "../types/market";
import { BrandMark } from "./BrandMark";
import { SiteFooter } from "./SiteFooter";
import type { LegalDocId } from "../data/legalDocs";

interface StepSignupProps {
  businessModel: BusinessModelId;
  niche: string;
  selectedPlan: PlanId;
  initialError?: string;
  onBack: () => void;
  onGoogleAuthenticated: (
    user: User,
    workspaceName: string,
    acceptedTermsAt: string
  ) => Promise<void>;
  onOpenLegal: (docId: LegalDocId) => void;
}

export const StepSignup: React.FC<StepSignupProps> = ({
  businessModel,
  niche,
  selectedPlan,
  initialError = "",
  onBack,
  onGoogleAuthenticated,
  onOpenLegal,
}) => {
  const [workspaceName, setWorkspaceName] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);

  useEffect(() => {
    if (initialError) {
      setError(initialError);
    }
  }, [initialError]);

  const modelLabel = getModelLabel(businessModel);

  const launchRedirectSignUp = async () => {
    const acceptedAt = new Date().toISOString();
    savePendingGoogleAuth({
      mode: "signup",
      businessModel,
      niche,
      workspaceName: workspaceName.trim() || undefined,
      planId: selectedPlan,
      acceptedTermsAt: acceptedAt,
    });
    await signInWithRedirect(auth, googleProvider);
  };

  const handleGoogleSignUp = async () => {
    setError("");
    if (!acceptedTerms) {
      setError(
        "Please check the agreement box above to accept the Terms of Service, Privacy Policy, Refund Policy, Acceptable Use Policy, and Disclaimer before signing up."
      );
      return;
    }
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      const derivedWorkspace =
        workspaceName.trim() ||
        `${(user.displayName || user.email || "Founder").split(" ")[0].split("@")[0]}'s ${modelLabel} Desk`;
      await onGoogleAuthenticated(user, derivedWorkspace, new Date().toISOString());
    } catch (err: unknown) {
      if (shouldFallbackToRedirect(err)) {
        try {
          await launchRedirectSignUp();
          return;
        } catch (redirectErr: unknown) {
          setError(formatAuthErrorMessage(redirectErr));
          return;
        }
      }
      setError(formatAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] text-[#111322] flex flex-col overflow-x-hidden">
      {/* 3-Zone Top Bar */}
      <header className="w-full border-b border-[#E2E5F1] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 sm:gap-8">
          <BrandMark />
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-500">
            <button
              type="button"
              onClick={onBack}
              className="hover:text-[#1E1B4B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              01. Business Model &amp; Niche
            </button>
            <span className="text-slate-300" aria-hidden="true">/</span>
            <span className="text-[#4338CA] font-semibold whitespace-nowrap shrink-0">
              02. Google Sign Up
            </span>
            <span className="text-slate-300" aria-hidden="true">/</span>
            <span className="whitespace-nowrap shrink-0">03. 3-Day Free Trial</span>
            <span className="text-slate-300" aria-hidden="true">/</span>
            <span className="whitespace-nowrap shrink-0">04. Live Market</span>
          </nav>
          <div className="shrink-0">
            <button
              type="button"
              onClick={onBack}
              className="px-3 sm:px-4 py-2 text-xs font-semibold text-[#1E1B4B] border border-[#E2E5F1] bg-white rounded-lg hover:bg-[#F6F7FB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Change Niche
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full min-w-0 mx-auto px-4 sm:px-6 py-8 sm:py-10 lg:py-16 flex items-center justify-center">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-[#E2E5F1] bg-white">
          {/* Left Midnight Indigo Brand Panel */}
          <div className="lg:col-span-5 bg-[#1E1B4B] text-white p-6 sm:p-8 lg:p-10 flex flex-col justify-between min-w-0">
            <div>
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-2 text-xs font-medium text-indigo-200 hover:text-white transition-colors mb-8 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Back to model &amp; niche</span>
              </button>

              <div className="text-xs font-medium text-emerald-400 mb-3">
                {modelLabel} · {niche}
              </div>

              <h1 className="font-display text-3xl font-bold tracking-tight text-white leading-tight text-balance mb-4">
                Sign up with Google to protect &amp; save your workspace
              </h1>
              <p className="text-sm text-indigo-100/80 leading-relaxed">
                Authenticate directly with your Gmail / Google account via{" "}
                <strong className="text-white">accounts.google.com</strong>. Your chosen model, niche, profit calculations, and Shopify connection stay protected and automatically signed in whenever you return.
              </p>
            </div>

            <div className="mt-10 pt-6 border-t border-indigo-900 space-y-3 text-xs">
              <div className="flex items-center justify-between gap-3">
                <span className="text-indigo-200">Business Model</span>
                <span className="font-semibold text-white">{modelLabel}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-indigo-200">Selected Niche</span>
                <span className="font-semibold text-white truncate max-w-[150px] sm:max-w-[190px]">{niche}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-indigo-200">Session Persistence</span>
                <span className="font-mono tabular-nums font-semibold text-emerald-400 text-right">
                  Protected · Auto Sign-In
                </span>
              </div>
            </div>
          </div>

          {/* Right Google OAuth Sign-Up Card */}
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-12 flex flex-col justify-center min-w-0">
            <div className="mb-8">
              <h2 className="font-display text-2xl font-bold text-[#1E1B4B] mb-2">
                Continue with your Gmail account
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Clicking below opens Google Sign-In (<span className="font-mono text-xs text-[#4338CA]">accounts.google.com</span>) so you can sign up securely in one step and stay signed in on return visits.
              </p>
            </div>

            <div className="space-y-5">
              <div>
                <label
                  htmlFor="workspace-name-google"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Store or Workspace Name (Optional)
                </label>
                <input
                  id="workspace-name-google"
                  type="text"
                  maxLength={100}
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                  placeholder={`e.g. Apex ${niche.split(" ")[0]} Lab`}
                  className="w-full px-4 py-3 text-sm bg-[#F6F7FB] border border-[#E2E5F1] rounded-lg text-[#111322] placeholder:text-slate-400 focus:outline-none focus:border-[#4338CA] focus:bg-white transition-colors"
                />
              </div>

              <div className="p-3.5 rounded-lg bg-[#F6F7FB] border border-[#E2E5F1]">
                <label
                  htmlFor="signup-legal-consent"
                  className="flex items-start gap-2.5 text-xs text-slate-600 leading-relaxed cursor-pointer"
                >
                  <input
                    id="signup-legal-consent"
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => {
                      setAcceptedTerms(e.target.checked);
                      if (e.target.checked && error) setError("");
                    }}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#4338CA] focus:ring-[#4338CA] shrink-0 cursor-pointer"
                  />
                  <span>
                    I have read and agree to the{" "}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenLegal("terms");
                      }}
                      className="font-semibold text-[#4338CA] hover:underline cursor-pointer"
                    >
                      Terms of Service
                    </button>
                    ,{" "}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenLegal("privacy");
                      }}
                      className="font-semibold text-[#4338CA] hover:underline cursor-pointer"
                    >
                      Privacy Policy
                    </button>
                    ,{" "}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenLegal("refund");
                      }}
                      className="font-semibold text-[#4338CA] hover:underline cursor-pointer"
                    >
                      Refund &amp; Cancellation Policy
                    </button>
                    ,{" "}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenLegal("acceptable_use");
                      }}
                      className="font-semibold text-[#4338CA] hover:underline cursor-pointer"
                    >
                      Acceptable Use Policy
                    </button>
                    , and acknowledge the{" "}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenLegal("disclaimer");
                      }}
                      className="font-semibold text-[#4338CA] hover:underline cursor-pointer"
                    >
                      Market Information Disclaimer
                    </button>
                    .
                  </span>
                </label>
              </div>

              {error && (
                <div
                  role="alert"
                  className="p-3.5 bg-red-50 border border-red-200 rounded-lg text-xs font-medium text-red-700 space-y-2"
                >
                  <p>{error}</p>
                  {acceptedTerms && canUseRedirectAuth() && (
                    <button
                      type="button"
                      onClick={() => {
                        setLoading(true);
                        void launchRedirectSignUp().catch((e: unknown) => {
                          setError(formatAuthErrorMessage(e));
                          setLoading(false);
                        });
                      }}
                      className="inline-block font-semibold text-[#4338CA] underline hover:text-[#3730A3] cursor-pointer"
                    >
                      Try full-page Google sign-in instead →
                    </button>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={handleGoogleSignUp}
                disabled={loading}
                className="w-full py-3.5 px-4 sm:px-5 bg-[#4338CA] hover:bg-[#3730A3] text-white rounded-xl font-semibold text-sm transition-colors flex items-center justify-between gap-3 disabled:opacity-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338CA]"
              >
                <span className="flex items-center gap-3 min-w-0 text-left">
                  <span className="w-7 h-7 bg-white rounded-md flex items-center justify-center shrink-0">
                    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                      />
                    </svg>
                  </span>
                  <span>
                    {loading ? "Connecting to Google..." : "Sign up with Google (Gmail)"}
                  </span>
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>

              <div className="pt-4 border-t border-[#E2E5F1] flex items-start gap-2.5 text-xs text-slate-500">
                <ShieldCheck className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Protected by Firebase Authentication &amp; private Firestore user rules. Only your verified Google account can read or modify your workspace data.
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter onOpenLegal={onOpenLegal} />
    </div>
  );
};
