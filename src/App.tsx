/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from "react";
import { getRedirectResult, onAuthStateChanged, signOut, type User } from "firebase/auth";
import { BrandMark } from "./components/BrandMark";
import { Dashboard } from "./components/Dashboard";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { LegalModal } from "./components/LegalModal";
import { PublicInfoPage, type PublicRoute } from "./components/PublicInfoPage";
import { StepBusinessAndNiche } from "./components/StepBusinessAndNiche";
import { StepCreditCard } from "./components/StepCreditCard";
import { StepSignup } from "./components/StepSignup";
import { StepSubscription } from "./components/StepSubscription";
import type { LegalDocId } from "./data/legalDocs";
import { auth } from "./firebase";
import { consumePendingGoogleAuth, formatAuthErrorMessage } from "./services/authHelpers";
import {
  createOrUpdateUserWorkspace,
  loadUserWorkspace,
  patchUserWorkspace,
} from "./services/workspaceService";
import type { BillingStatus, BusinessModelId, PlanId, UserSession } from "./types/market";

type FlowStep = "business_niche" | "signup" | "subscription" | "credit_card" | "dashboard";

function getPublicRouteFromPath(rawPath: string): PublicRoute | null {
  const clean = rawPath.toLowerCase().replace(/\/+$/, "") || "/";
  if (clean === "/pricing") return "pricing";
  if (clean === "/terms" || clean === "/terms-of-service") return "terms";
  if (clean === "/privacy" || clean === "/privacy-policy") return "privacy";
  if (clean === "/refunds" || clean === "/refund" || clean === "/refund-policy") {
    return "refunds";
  }
  if (clean === "/disclaimer") return "disclaimer";
  if (clean === "/acceptable-use") return "acceptable_use";
  if (clean === "/contact") return "contact";
  return null;
}

const ROUTE_TITLES: Record<PublicRoute, string> = {
  pricing: "Pricing — Ventory",
  terms: "Terms of Service — Ventory",
  privacy: "Privacy Policy — Ventory",
  refunds: "Refund & Cancellation Policy — Ventory",
  disclaimer: "Market Information Disclaimer — Ventory",
  acceptable_use: "Acceptable Use Policy — Ventory",
  contact: "Contact & Support — Ventory",
};

const DOC_PATH_MAP: Record<LegalDocId, string> = {
  terms: "/terms",
  privacy: "/privacy",
  disclaimer: "/disclaimer",
  refund: "/refunds",
  acceptable_use: "/acceptable-use",
  contact: "/contact",
};

function AppContent() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== "undefined" ? window.location.pathname : "/"
  );
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [step, setStep] = useState<FlowStep>("business_niche");
  const [billingReturnStep, setBillingReturnStep] = useState<"subscription" | "dashboard">(
    "subscription"
  );
  const [selectedModel, setSelectedModel] = useState<BusinessModelId | null>(null);
  const [selectedNiche, setSelectedNiche] = useState<string>("");
  const [workspaceName, setWorkspaceName] = useState<string>("");
  const [selectedPlan, setSelectedPlan] = useState<PlanId>("basic");
  const [billingStatus, setBillingStatus] = useState<BillingStatus>("trial_free");
  const [cardBrand, setCardBrand] = useState<string>("");
  const [cardLast4, setCardLast4] = useState<string>("");
  const [cardVerifiedAt, setCardVerifiedAt] = useState<string>("");
  const [paddleTransactionId, setPaddleTransactionId] = useState<string>("");
  const [paddleSubscriptionId, setPaddleSubscriptionId] = useState<string>("");
  const [paddleCustomerId, setPaddleCustomerId] = useState<string>("");
  const [selectedProductId, setSelectedProductId] = useState<string>("spray-bottle");
  const [shopifyDomain, setShopifyDomain] = useState<string>("");
  const [trialStartedAt, setTrialStartedAt] = useState<string>("");
  const [authError, setAuthError] = useState<string>("");
  const [legalOpen, setLegalOpen] = useState(false);
  const [activeLegalDoc, setActiveLegalDoc] = useState<LegalDocId>("terms");
  const authFlowLockRef = useRef(false);

  const publicRoute = getPublicRouteFromPath(pathname);

  const navigate = (targetPath: string) => {
    const normalized = targetPath.startsWith("/") ? targetPath : `/${targetPath}`;
    if (window.location.pathname !== normalized) {
      window.history.pushState({}, "", normalized);
      setPathname(normalized);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    if (publicRoute) {
      document.title = ROUTE_TITLES[publicRoute];
    } else {
      document.title = "Ventory — Live Market Analysis & AI Trend Intelligence";
    }
  }, [publicRoute]);

  const openLegal = (docId: LegalDocId) => {
    setActiveLegalDoc(docId);
    setLegalOpen(true);
  };

  // Restore signed-in session automatically (and complete any redirect sign-in on mobile)
  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    const initAuth = async () => {
      try {
        const redirectRes = await getRedirectResult(auth);
        if (active && redirectRes?.user) {
          authFlowLockRef.current = true;
          const pending = consumePendingGoogleAuth();
          const user = redirectRes.user;
          try {
            if (pending?.mode === "signup") {
              const model = pending.businessModel ?? "dropshipping";
              const niche = pending.niche || "Home & Kitchen Essentials";
              const wsName =
                pending.workspaceName ||
                `${(user.displayName || user.email || "Founder").split(" ")[0].split("@")[0]}'s Ventory Desk`;
              const acceptedTermsAt = pending.acceptedTermsAt || new Date().toISOString();
              const existing = await loadUserWorkspace(user.uid);
              if (existing && existing.onboardingComplete) {
                setSelectedModel(model);
                setSelectedNiche(niche);
                setWorkspaceName(wsName || existing.workspaceName);
                setSelectedPlan(existing.planId);
                setBillingStatus(existing.billingStatus ?? "trial_free");
                setCardBrand(existing.cardBrand ?? "");
                setCardLast4(existing.cardLast4 ?? "");
                setCardVerifiedAt(existing.cardVerifiedAt ?? "");
                setPaddleTransactionId(existing.paddleTransactionId ?? "");
                setPaddleSubscriptionId(existing.paddleSubscriptionId ?? "");
                setPaddleCustomerId(existing.paddleCustomerId ?? "");
                setTrialStartedAt(existing.trialStartedAt || new Date().toISOString());
                await patchUserWorkspace(user.uid, {
                  businessModel: model,
                  niche,
                  acceptedTermsAt,
                });
                setFirebaseUser(user);
                setStep("subscription");
              } else {
                const plan = pending.planId ?? "basic";
                await createOrUpdateUserWorkspace({
                  uid: user.uid,
                  email: user.email || "user@gmail.com",
                  displayName: user.displayName || "Founder",
                  workspaceName: wsName,
                  businessModel: model,
                  niche,
                  planId: plan,
                  billingStatus: "trial_free",
                  acceptedTermsAt,
                  onboardingComplete: false,
                });
                setFirebaseUser(user);
                setSelectedModel(model);
                setSelectedNiche(niche);
                setSelectedPlan(plan);
                setWorkspaceName(wsName);
                setBillingStatus("trial_free");
                setStep("subscription");
              }
            } else {
              const existing = await loadUserWorkspace(user.uid);
              setFirebaseUser(user);
              if (existing) {
                setSelectedModel(existing.businessModel);
                setSelectedNiche(existing.niche);
                setWorkspaceName(existing.workspaceName);
                setSelectedPlan(existing.planId);
                setBillingStatus(existing.billingStatus ?? "trial_free");
                setCardBrand(existing.cardBrand ?? "");
                setCardLast4(existing.cardLast4 ?? "");
                setCardVerifiedAt(existing.cardVerifiedAt ?? "");
                setPaddleTransactionId(existing.paddleTransactionId ?? "");
                setPaddleSubscriptionId(existing.paddleSubscriptionId ?? "");
                setPaddleCustomerId(existing.paddleCustomerId ?? "");
                setSelectedProductId(existing.selectedProductId || "spray-bottle");
                setShopifyDomain(existing.shopifyDomain || "");
                setTrialStartedAt(existing.trialStartedAt || new Date().toISOString());
                setStep(existing.onboardingComplete ? "dashboard" : "subscription");
              } else {
                const model = pending?.businessModel ?? "dropshipping";
                const niche = pending?.niche || "Home & Kitchen Essentials";
                const plan = pending?.planId ?? "basic";
                const wsName = `${(user.displayName || "Founder").split(" ")[0]}'s Ventory Desk`;
                await createOrUpdateUserWorkspace({
                  uid: user.uid,
                  email: user.email || "user@gmail.com",
                  displayName: user.displayName || "Founder",
                  workspaceName: wsName,
                  businessModel: model,
                  niche,
                  planId: plan,
                  billingStatus: "trial_free",
                  onboardingComplete: false,
                });
                setSelectedModel(model);
                setSelectedNiche(niche);
                setSelectedPlan(plan);
                setWorkspaceName(wsName);
                setBillingStatus("trial_free");
                setStep("subscription");
              }
            }
          } finally {
            authFlowLockRef.current = false;
          }
        }
      } catch (err) {
        consumePendingGoogleAuth();
        if (active) {
          setAuthError(formatAuthErrorMessage(err));
        }
      }

      if (!active) return;

      unsubscribe = onAuthStateChanged(auth, async (user) => {
        if (!active) return;
        setFirebaseUser(user);
        if (user && !authFlowLockRef.current) {
          try {
            const workspace = await loadUserWorkspace(user.uid);
            if (!active || authFlowLockRef.current) return;
            if (workspace) {
              setSelectedModel(workspace.businessModel);
              setSelectedNiche(workspace.niche);
              setWorkspaceName(workspace.workspaceName);
              setSelectedPlan(workspace.planId);
              setBillingStatus(workspace.billingStatus ?? "trial_free");
              setCardBrand(workspace.cardBrand ?? "");
              setCardLast4(workspace.cardLast4 ?? "");
              setCardVerifiedAt(workspace.cardVerifiedAt ?? "");
              setPaddleTransactionId(workspace.paddleTransactionId ?? "");
              setPaddleSubscriptionId(workspace.paddleSubscriptionId ?? "");
              setPaddleCustomerId(workspace.paddleCustomerId ?? "");
              if (workspace.selectedProductId) {
                setSelectedProductId(workspace.selectedProductId);
              }
              if (workspace.shopifyDomain) {
                setShopifyDomain(workspace.shopifyDomain);
              }
              if (workspace.trialStartedAt) {
                setTrialStartedAt(workspace.trialStartedAt);
              }
              if (workspace.onboardingComplete) {
                setStep("dashboard");
              }
            }
          } catch (err) {
            console.error("Failed to load workspace on boot:", err);
          }
        }
        if (active) {
          setAuthReady(true);
        }
      });
    };

    void initAuth();
    return () => {
      active = false;
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const handleSelectModel = (modelId: BusinessModelId) => {
    setSelectedModel(modelId);
  };

  const handleSelectNicheAndProceed = async (
    modelId: BusinessModelId,
    niche: string
  ) => {
    setSelectedModel(modelId);
    setSelectedNiche(niche);
    if (firebaseUser) {
      try {
        await patchUserWorkspace(firebaseUser.uid, {
          businessModel: modelId,
          niche,
        });
      } catch (err) {
        console.error("Failed to persist niche selection:", err);
      }
      setStep("subscription");
    } else {
      setStep("signup");
    }
  };

  const handleGoogleAuthenticated = async (
    user: User,
    wsName: string,
    acceptedTermsAt: string
  ) => {
    authFlowLockRef.current = true;
    try {
      const model = selectedModel ?? "dropshipping";
      const niche = selectedNiche || "Home & Kitchen Essentials";
      const existing = await loadUserWorkspace(user.uid);

      if (existing && existing.onboardingComplete) {
        setSelectedModel(model);
        setSelectedNiche(niche);
        setWorkspaceName(wsName || existing.workspaceName);
        setSelectedPlan(existing.planId);
        setBillingStatus(existing.billingStatus ?? "trial_free");
        setCardBrand(existing.cardBrand ?? "");
        setCardLast4(existing.cardLast4 ?? "");
        setCardVerifiedAt(existing.cardVerifiedAt ?? "");
        setPaddleTransactionId(existing.paddleTransactionId ?? "");
        setPaddleSubscriptionId(existing.paddleSubscriptionId ?? "");
        setPaddleCustomerId(existing.paddleCustomerId ?? "");
        setTrialStartedAt(existing.trialStartedAt || new Date().toISOString());
        await patchUserWorkspace(user.uid, {
          businessModel: model,
          niche,
          acceptedTermsAt,
        });
        setStep("subscription");
        return;
      }

      await createOrUpdateUserWorkspace({
        uid: user.uid,
        email: user.email || "user@gmail.com",
        displayName: user.displayName || "Founder",
        workspaceName: wsName,
        businessModel: model,
        niche,
        planId: selectedPlan,
        billingStatus: "trial_free",
        acceptedTermsAt,
        onboardingComplete: false,
      });

      setFirebaseUser(user);
      setWorkspaceName(wsName);
      setBillingStatus("trial_free");
      setStep("subscription");
    } finally {
      authFlowLockRef.current = false;
    }
  };

  const handleExistingUserSignIn = async (user: User) => {
    authFlowLockRef.current = true;
    try {
      setFirebaseUser(user);
      const existing = await loadUserWorkspace(user.uid);
      if (existing) {
        setSelectedModel(existing.businessModel);
        setSelectedNiche(existing.niche);
        setWorkspaceName(existing.workspaceName);
        setSelectedPlan(existing.planId);
        setBillingStatus(existing.billingStatus ?? "trial_free");
        setCardBrand(existing.cardBrand ?? "");
        setCardLast4(existing.cardLast4 ?? "");
        setCardVerifiedAt(existing.cardVerifiedAt ?? "");
        setPaddleTransactionId(existing.paddleTransactionId ?? "");
        setPaddleSubscriptionId(existing.paddleSubscriptionId ?? "");
        setPaddleCustomerId(existing.paddleCustomerId ?? "");
        setSelectedProductId(existing.selectedProductId || "spray-bottle");
        setShopifyDomain(existing.shopifyDomain || "");
        setTrialStartedAt(existing.trialStartedAt || new Date().toISOString());
        setStep(existing.onboardingComplete ? "dashboard" : "subscription");
      } else {
        const model = selectedModel ?? "dropshipping";
        const niche = selectedNiche || "Home & Kitchen Essentials";
        const wsName = `${(user.displayName || "Founder").split(" ")[0]}'s Ventory Desk`;
        await createOrUpdateUserWorkspace({
          uid: user.uid,
          email: user.email || "user@gmail.com",
          displayName: user.displayName || "Founder",
          workspaceName: wsName,
          businessModel: model,
          niche,
          planId: "basic",
          billingStatus: "trial_free",
          onboardingComplete: false,
        });
        setSelectedModel(model);
        setSelectedNiche(niche);
        setWorkspaceName(wsName);
        setBillingStatus("trial_free");
        setStep("subscription");
      }
    } finally {
      authFlowLockRef.current = false;
    }
  };

  const handleStartTrial = async () => {
    const startedAt = trialStartedAt || new Date().toISOString();
    setTrialStartedAt(startedAt);
    if (firebaseUser) {
      try {
        await patchUserWorkspace(firebaseUser.uid, {
          planId: selectedPlan,
          billingStatus,
          onboardingComplete: true,
          trialStartedAt: startedAt,
        });
      } catch (err) {
        console.error("Failed to start trial in Firestore:", err);
      }
    }
    setStep("dashboard");
  };

  const handleProceedWithCard = () => {
    setBillingReturnStep("subscription");
    setStep("credit_card");
  };

  const handleOpenBillingFromDashboard = (targetPlan?: PlanId) => {
    if (targetPlan) {
      setSelectedPlan(targetPlan);
    }
    setBillingReturnStep("dashboard");
    setStep("credit_card");
  };

  const handleCardVerified = async (details: {
    planId: PlanId;
    cardBrand: string;
    cardLast4?: string;
    cardVerifiedAt: string;
    paddleTransactionId?: string;
    paddleSubscriptionId?: string;
    paddleCustomerId?: string;
  }) => {
    const startedAt = trialStartedAt || new Date().toISOString();
    setSelectedPlan(details.planId);
    setBillingStatus("card_verified");
    setCardBrand(details.cardBrand);
    setCardLast4(details.cardLast4 ?? "");
    setCardVerifiedAt(details.cardVerifiedAt);
    setPaddleTransactionId(details.paddleTransactionId ?? "");
    setPaddleSubscriptionId(details.paddleSubscriptionId ?? "");
    setPaddleCustomerId(details.paddleCustomerId ?? "");
    setTrialStartedAt(startedAt);

    if (firebaseUser) {
      await patchUserWorkspace(firebaseUser.uid, {
        planId: details.planId,
        billingStatus: "card_verified",
        cardBrand: details.cardBrand,
        ...(details.cardLast4 ? { cardLast4: details.cardLast4 } : {}),
        cardVerifiedAt: details.cardVerifiedAt,
        ...(details.paddleTransactionId
          ? { paddleTransactionId: details.paddleTransactionId }
          : {}),
        ...(details.paddleSubscriptionId
          ? { paddleSubscriptionId: details.paddleSubscriptionId }
          : {}),
        ...(details.paddleCustomerId
          ? { paddleCustomerId: details.paddleCustomerId }
          : {}),
        onboardingComplete: true,
        trialStartedAt: startedAt,
      });
    }
    setStep("dashboard");
  };

  const handleCancelSubscription = async () => {
    if (firebaseUser) {
      await patchUserWorkspace(firebaseUser.uid, {
        clearCardBilling: true,
      });
    }
    setBillingStatus("trial_free");
    setCardBrand("");
    setCardLast4("");
    setCardVerifiedAt("");
    setPaddleTransactionId("");
    setPaddleSubscriptionId("");
    setPaddleCustomerId("");
    setStep("dashboard");
  };

  const handleUpdateModelAndNiche = (
    modelId: BusinessModelId,
    niche: string
  ) => {
    setSelectedModel(modelId);
    setSelectedNiche(niche);
    if (firebaseUser && niche.trim().length > 0) {
      void patchUserWorkspace(firebaseUser.uid, {
        businessModel: modelId,
        niche,
      }).catch((err) => {
        console.error("Failed to update model/niche in Firestore:", err);
      });
    }
  };

  const handleUpdatePlan = (planId: PlanId) => {
    setSelectedPlan(planId);
    if (firebaseUser) {
      void patchUserWorkspace(firebaseUser.uid, { planId }).catch((err) => {
        console.error("Failed to update plan in Firestore:", err);
      });
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Sign out error:", err);
    }
    setFirebaseUser(null);
    setStep("business_niche");
    setSelectedModel(null);
    setSelectedNiche("");
    setWorkspaceName("");
    setSelectedPlan("basic");
    setBillingStatus("trial_free");
    setCardBrand("");
    setCardLast4("");
    setCardVerifiedAt("");
    setPaddleTransactionId("");
    setPaddleSubscriptionId("");
    setPaddleCustomerId("");
    setShopifyDomain("");
  };

  if (publicRoute) {
    return (
      <PublicInfoPage
        route={publicRoute}
        selectedPlan={selectedPlan}
        isSignedIn={Boolean(firebaseUser)}
        onSelectPlan={setSelectedPlan}
        onNavigate={navigate}
      />
    );
  }

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F6F7FB] flex flex-col items-center justify-center p-6">
        <BrandMark />
        <p className="mt-4 text-xs font-medium text-slate-500">
          Restoring your protected workspace...
        </p>
      </div>
    );
  }

  const renderCurrentStep = () => {
    if (step === "business_niche") {
      return (
        <StepBusinessAndNiche
          selectedModel={selectedModel}
          selectedNiche={selectedNiche}
          selectedPlan={selectedPlan}
          initialSignInError={authError}
          onSelectModel={handleSelectModel}
          onSelectPlan={setSelectedPlan}
          onSelectNicheAndProceed={handleSelectNicheAndProceed}
          onExistingUserSignIn={handleExistingUserSignIn}
          onOpenLegal={(docId) => navigate(DOC_PATH_MAP[docId])}
          onNavigate={navigate}
        />
      );
    }

    if (step === "signup" && selectedModel) {
      return (
        <StepSignup
          businessModel={selectedModel}
          niche={selectedNiche}
          selectedPlan={selectedPlan}
          initialError={authError}
          onBack={() => setStep("business_niche")}
          onGoogleAuthenticated={handleGoogleAuthenticated}
          onOpenLegal={openLegal}
        />
      );
    }

    if (step === "subscription" && selectedModel) {
      return (
        <StepSubscription
          email={firebaseUser?.email || ""}
          fullName={firebaseUser?.displayName || ""}
          businessModel={selectedModel}
          niche={selectedNiche}
          selectedPlan={selectedPlan}
          onSelectPlan={setSelectedPlan}
          onBack={() => setStep(firebaseUser ? "business_niche" : "signup")}
          onStartTrial={() => void handleStartTrial()}
          onProceedWithCard={handleProceedWithCard}
          onOpenLegal={openLegal}
        />
      );
    }

    if (step === "credit_card") {
      const activeModel = selectedModel ?? "dropshipping";
      const activeNiche = selectedNiche || "Home & Kitchen Essentials";
      return (
        <StepCreditCard
          userId={firebaseUser?.uid}
          email={firebaseUser?.email || ""}
          fullName={firebaseUser?.displayName || ""}
          businessModel={activeModel}
          niche={activeNiche}
          selectedPlan={selectedPlan}
          existingCardBrand={cardBrand}
          existingCardLast4={cardLast4}
          existingPaddleSubscriptionId={paddleSubscriptionId}
          backLabel={
            billingReturnStep === "dashboard"
              ? "Back to Live Dashboard"
              : "Back to Plans"
          }
          onSelectPlan={handleUpdatePlan}
          onBack={() => setStep(billingReturnStep)}
          onCardVerified={handleCardVerified}
          onUseFreeTrialOnly={() => void handleStartTrial()}
          onCancelSubscription={
            billingStatus === "card_verified"
              ? () => handleCancelSubscription()
              : undefined
          }
          onOpenLegal={openLegal}
        />
      );
    }

    const session: UserSession = {
      userId: firebaseUser?.uid,
      fullName: firebaseUser?.displayName || "Founder",
      email: firebaseUser?.email || "founder@gmail.com",
      workspaceName: workspaceName || "Ventory Market Desk",
      businessModel: selectedModel ?? "dropshipping",
      niche: selectedNiche || "Home & Kitchen Essentials",
      planId: selectedPlan,
      billingStatus,
      cardBrand: cardBrand || undefined,
      cardLast4: cardLast4 || undefined,
      cardVerifiedAt: cardVerifiedAt || undefined,
      paddleTransactionId: paddleTransactionId || undefined,
      paddleSubscriptionId: paddleSubscriptionId || undefined,
      paddleCustomerId: paddleCustomerId || undefined,
      selectedProductId,
      shopifyDomain,
      trialStartedAt: trialStartedAt || new Date().toISOString(),
    };

    return (
      <Dashboard
        session={session}
        onUpdateModelAndNiche={handleUpdateModelAndNiche}
        onUpdatePlan={handleUpdatePlan}
        onOpenBilling={handleOpenBillingFromDashboard}
        onOpenLegal={openLegal}
        onSignOut={handleSignOut}
      />
    );
  };

  return (
    <>
      {renderCurrentStep()}
      <LegalModal
        isOpen={legalOpen}
        activeDoc={activeLegalDoc}
        userId={firebaseUser?.uid}
        userEmail={firebaseUser?.email ?? undefined}
        onSelectDoc={setActiveLegalDoc}
        onClose={() => setLegalOpen(false)}
        onAccountDeleted={handleSignOut}
      />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
