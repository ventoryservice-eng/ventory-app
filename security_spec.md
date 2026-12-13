# Security Specification — Ventory Firestore Rules

## 1. Data Invariants
1. A `UserWorkspace` document at `/users/{userId}` can only be read, created, or updated by an authenticated user whose `request.auth.uid == userId`, `data.uid == request.auth.uid`, and who either has `email_verified == true` or signed in via Google OAuth (`sign_in_provider == 'google.com'`).
2. Users cannot spoof another user's `uid`, inject unvalidated shadow fields, set arbitrary `createdAt` or `updatedAt` timestamps (must equal `request.time`), or change their `uid`/`email` after creation.
3. Payment billing fields on `UserWorkspace` only accept `billingStatus` in `['trial_free', 'card_verified']` and masked non-sensitive metadata (`cardBrand`, 4-digit `cardLast4`, `cardVerifiedAt`); raw card numbers (PAN) and CVV codes are strictly rejected by schema rules and never persisted.
4. A `SavedCalculation` document at `/users/{userId}/savedCalculations/{calcId}` requires the parent `/users/{userId}` document to exist, `data.ownerId == request.auth.uid`, and numeric fields within valid finite bounds.
5. No blanket `isSignedIn()` reads or unscoped `list` queries are permitted on user PII documents.

## 2. Adversarial Payloads ("Dirty Dozen")
1. Unauthenticated read on `/users/user_1` -> PERMISSION_DENIED
2. Cross-user read on `/users/user_2` as `user_1` -> PERMISSION_DENIED
3. Unverified non-Google user (`email_verified: false`, `sign_in_provider: "password"`) writing `/users/user_1` -> PERMISSION_DENIED
4. UID spoofing (`uid: "user_2"` in `/users/user_1`) -> PERMISSION_DENIED
5. Shadow field injection (`isAdmin: true` or raw `cardNumber` in `/users/user_1`) -> PERMISSION_DENIED
6. Invalid `businessModel` enum (`"crypto_scheme"`) -> PERMISSION_DENIED
7. Invalid `planId` enum (`"enterprise_free"`) -> PERMISSION_DENIED
8. Invalid `billingStatus` enum (`"free_unlimited"`) or non-4-digit `cardLast4` (`"424242"`) -> PERMISSION_DENIED
9. Client-forged `createdAt` timestamp not equal to `request.time` -> PERMISSION_DENIED
10. Mutating immutable `uid` or `createdAt` on update -> PERMISSION_DENIED
11. Oversized `niche` string (> 120 chars) -> PERMISSION_DENIED
12. Creating `/users/user_1/savedCalculations/calc_1` with `ownerId: "user_2"` or listing `/users` -> PERMISSION_DENIED
