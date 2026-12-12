import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../firebase";
import type { BillingStatus, BusinessModelId, PlanId } from "../types/market";

export interface FirestoreWorkspaceDoc {
  uid: string;
  email: string;
  displayName: string;
  workspaceName: string;
  businessModel: BusinessModelId;
  niche: string;
  planId: PlanId;
  billingStatus?: BillingStatus;
  cardBrand?: string;
  cardLast4?: string;
  cardVerifiedAt?: string;
  acceptedTermsAt?: string;
  paddleTransactionId?: string;
  paddleSubscriptionId?: string;
  paddleCustomerId?: string;
  selectedProductId?: string;
  shopifyDomain?: string;
  onboardingComplete: boolean;
  trialStartedAt?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SavedCalculationDoc {
  id: string;
  ownerId: string;
  productName: string;
  businessModel: BusinessModelId;
  retailPrice: number;
  unitCost: number;
  shippingCost: number;
  adCpa: number;
  monthlyUnits: number;
  netProfitPerUnit: number;
  createdAt?: unknown;
}

function clampString(value: string, maxLen: number, fallback = ""): string {
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, maxLen);
}

export async function loadUserWorkspace(
  uid: string
): Promise<FirestoreWorkspaceDoc | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, "users", uid));
    if (!snap.exists()) return null;
    return snap.data() as FirestoreWorkspaceDoc;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createOrUpdateUserWorkspace(params: {
  uid: string;
  email: string;
  displayName: string;
  workspaceName: string;
  businessModel: BusinessModelId;
  niche: string;
  planId: PlanId;
  billingStatus?: BillingStatus;
  acceptedTermsAt?: string;
  onboardingComplete: boolean;
  selectedProductId?: string;
  shopifyDomain?: string;
  trialStartedAt?: string;
}): Promise<FirestoreWorkspaceDoc> {
  const path = `users/${params.uid}`;
  const docRef = doc(db, "users", params.uid);

  try {
    const existingSnap = await getDoc(docRef);
    const safeDisplayName = clampString(params.displayName, 80, "Founder");
    const safeWorkspaceName = clampString(
      params.workspaceName,
      100,
      `${safeDisplayName.split(" ")[0]}'s Ventory Desk`
    );
    const safeEmail = clampString(params.email, 160, "user@gmail.com");
    const safeNiche = clampString(params.niche, 120, "Home & Kitchen Essentials");

    if (!existingSnap.exists()) {
      const payload: FirestoreWorkspaceDoc = {
        uid: params.uid,
        email: safeEmail,
        displayName: safeDisplayName,
        workspaceName: safeWorkspaceName,
        businessModel: params.businessModel,
        niche: safeNiche,
        planId: params.planId,
        billingStatus: params.billingStatus ?? "trial_free",
        onboardingComplete: params.onboardingComplete,
        ...(params.acceptedTermsAt
          ? { acceptedTermsAt: clampString(params.acceptedTermsAt, 64) }
          : {}),
        ...(params.selectedProductId
          ? { selectedProductId: clampString(params.selectedProductId, 80) }
          : {}),
        ...(params.shopifyDomain
          ? { shopifyDomain: clampString(params.shopifyDomain, 120) }
          : {}),
        ...(params.trialStartedAt
          ? { trialStartedAt: clampString(params.trialStartedAt, 64) }
          : {}),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(docRef, payload);
      return payload;
    } else {
      const updates: Record<string, unknown> = {
        displayName: safeDisplayName,
        workspaceName: safeWorkspaceName,
        businessModel: params.businessModel,
        niche: safeNiche,
        planId: params.planId,
        onboardingComplete: params.onboardingComplete,
        updatedAt: serverTimestamp(),
      };
      if (params.billingStatus !== undefined) {
        updates.billingStatus = params.billingStatus;
      }
      if (params.acceptedTermsAt !== undefined) {
        updates.acceptedTermsAt = clampString(params.acceptedTermsAt, 64);
      }
      if (params.selectedProductId !== undefined) {
        updates.selectedProductId = clampString(params.selectedProductId, 80);
      }
      if (params.shopifyDomain !== undefined) {
        updates.shopifyDomain = clampString(params.shopifyDomain, 120);
      }
      if (params.trialStartedAt !== undefined) {
        updates.trialStartedAt = clampString(params.trialStartedAt, 64);
      }
      await updateDoc(docRef, updates);
      return {
        ...(existingSnap.data() as FirestoreWorkspaceDoc),
        ...updates,
      } as FirestoreWorkspaceDoc;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function patchUserWorkspace(
  uid: string,
  updates: Partial<{
    workspaceName: string;
    businessModel: BusinessModelId;
    niche: string;
    planId: PlanId;
    billingStatus: BillingStatus;
    cardBrand: string;
    cardLast4: string;
    cardVerifiedAt: string;
    paddleTransactionId: string;
    paddleSubscriptionId: string;
    paddleCustomerId: string;
    clearCardBilling: boolean;
    acceptedTermsAt: string;
    selectedProductId: string;
    shopifyDomain: string;
    onboardingComplete: boolean;
    trialStartedAt: string;
  }>
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const payload: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (updates.workspaceName !== undefined) {
      payload.workspaceName = clampString(updates.workspaceName, 100, "Ventory Desk");
    }
    if (updates.businessModel !== undefined) {
      payload.businessModel = updates.businessModel;
    }
    if (updates.niche !== undefined) {
      payload.niche = clampString(updates.niche, 120, "Home & Kitchen Essentials");
    }
    if (updates.planId !== undefined) {
      payload.planId = updates.planId;
    }
    if (updates.billingStatus !== undefined) {
      payload.billingStatus = updates.billingStatus;
    }
    if (updates.clearCardBilling) {
      payload.billingStatus = "trial_free";
      payload.cardBrand = deleteField();
      payload.cardLast4 = deleteField();
      payload.cardVerifiedAt = deleteField();
      payload.paddleTransactionId = deleteField();
      payload.paddleSubscriptionId = deleteField();
      payload.paddleCustomerId = deleteField();
    } else {
      if (updates.cardBrand !== undefined) {
        payload.cardBrand = clampString(updates.cardBrand, 32, "Card");
      }
      if (updates.cardLast4 !== undefined) {
        const onlyDigits = updates.cardLast4.replace(/\D/g, "").slice(-4);
        if (onlyDigits.length === 4) {
          payload.cardLast4 = onlyDigits;
        }
      }
      if (updates.cardVerifiedAt !== undefined) {
        payload.cardVerifiedAt = clampString(updates.cardVerifiedAt, 64);
      }
      if (
        updates.paddleTransactionId !== undefined &&
        /^txn_[a-zA-Z0-9]+$/.test(updates.paddleTransactionId.trim())
      ) {
        payload.paddleTransactionId = updates.paddleTransactionId.trim().slice(0, 80);
      }
      if (
        updates.paddleSubscriptionId !== undefined &&
        /^sub_[a-zA-Z0-9]+$/.test(updates.paddleSubscriptionId.trim())
      ) {
        payload.paddleSubscriptionId = updates.paddleSubscriptionId.trim().slice(0, 80);
      }
      if (
        updates.paddleCustomerId !== undefined &&
        /^ctm_[a-zA-Z0-9]+$/.test(updates.paddleCustomerId.trim())
      ) {
        payload.paddleCustomerId = updates.paddleCustomerId.trim().slice(0, 80);
      }
    }
    if (updates.acceptedTermsAt !== undefined) {
      payload.acceptedTermsAt = clampString(updates.acceptedTermsAt, 64);
    }
    if (updates.selectedProductId !== undefined) {
      payload.selectedProductId = clampString(updates.selectedProductId, 80);
    }
    if (updates.shopifyDomain !== undefined) {
      payload.shopifyDomain = clampString(updates.shopifyDomain, 120);
    }
    if (updates.onboardingComplete !== undefined) {
      payload.onboardingComplete = updates.onboardingComplete;
    }
    if (updates.trialStartedAt !== undefined) {
      payload.trialStartedAt = clampString(updates.trialStartedAt, 64);
    }
    await updateDoc(doc(db, "users", uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveCalculationSnapshot(
  uid: string,
  calc: Omit<SavedCalculationDoc, "id" | "ownerId" | "createdAt">
): Promise<string> {
  const calcId = `calc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `users/${uid}/savedCalculations/${calcId}`;
  try {
    await setDoc(doc(db, "users", uid, "savedCalculations", calcId), {
      ownerId: uid,
      productName: clampString(calc.productName, 140, "Product"),
      businessModel: calc.businessModel,
      retailPrice: Number(calc.retailPrice.toFixed(2)),
      unitCost: Number(calc.unitCost.toFixed(2)),
      shippingCost: Number(calc.shippingCost.toFixed(2)),
      adCpa: Number(calc.adCpa.toFixed(2)),
      monthlyUnits: Math.round(calc.monthlyUnits),
      netProfitPerUnit: Number(calc.netProfitPerUnit.toFixed(2)),
      createdAt: serverTimestamp(),
    });
    return calcId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

function extractCreatedAtMillis(val: unknown): number {
  if (!val) return 0;
  if (typeof val === "object" && val !== null) {
    const maybeTs = val as { toMillis?: () => number; seconds?: number };
    if (typeof maybeTs.toMillis === "function") {
      return maybeTs.toMillis();
    }
    if (typeof maybeTs.seconds === "number") {
      return maybeTs.seconds * 1000;
    }
  }
  if (typeof val === "number") return val;
  if (typeof val === "string") {
    const parsed = Date.parse(val);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  return 0;
}

export function subscribeSavedCalculations(
  uid: string,
  onData: (items: SavedCalculationDoc[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const colPath = `users/${uid}/savedCalculations`;
  const q = query(
    collection(db, "users", uid, "savedCalculations"),
    where("ownerId", "==", uid)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => ({
          id: d.id,
          ...(d.data() as Omit<SavedCalculationDoc, "id">),
        }))
        .sort(
          (a, b) =>
            extractCreatedAtMillis(b.createdAt) - extractCreatedAtMillis(a.createdAt)
        );
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, colPath);
      } catch (wrapped) {
        if (onError) {
          onError(
            wrapped instanceof Error
              ? wrapped
              : new Error("Could not load saved scenarios.")
          );
        }
      }
    }
  );
}

export async function deleteSavedCalculation(
  uid: string,
  calcId: string
): Promise<void> {
  const path = `users/${uid}/savedCalculations/${calcId}`;
  try {
    await deleteDoc(doc(db, "users", uid, "savedCalculations", calcId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function exportUserWorkspaceData(uid: string): Promise<{
  exportedAt: string;
  workspace: FirestoreWorkspaceDoc | null;
  savedCalculations: SavedCalculationDoc[];
}> {
  const userPath = `users/${uid}`;
  const calcsPath = `users/${uid}/savedCalculations`;
  let workspace: FirestoreWorkspaceDoc | null = null;
  let savedCalculations: SavedCalculationDoc[] = [];

  try {
    const snap = await getDoc(doc(db, "users", uid));
    workspace = snap.exists() ? (snap.data() as FirestoreWorkspaceDoc) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  try {
    const q = query(
      collection(db, "users", uid, "savedCalculations"),
      where("ownerId", "==", uid)
    );
    const snap = await getDocs(q);
    savedCalculations = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<SavedCalculationDoc, "id">),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, calcsPath);
  }

  return {
    exportedAt: new Date().toISOString(),
    workspace,
    savedCalculations,
  };
}

export async function deleteUserWorkspaceData(uid: string): Promise<void> {
  const userPath = `users/${uid}`;
  const calcsPath = `users/${uid}/savedCalculations`;

  try {
    const q = query(
      collection(db, "users", uid, "savedCalculations"),
      where("ownerId", "==", uid)
    );
    const snap = await getDocs(q);
    for (const calcDoc of snap.docs) {
      await deleteDoc(doc(db, "users", uid, "savedCalculations", calcDoc.id));
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, calcsPath);
  }

  try {
    await deleteDoc(doc(db, "users", uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, userPath);
  }
}
