# Firestore Security Specification (`security_spec.md`)

## 1. Data Invariants
1. A `UserAccountData` document under `/users/{userId}/private/accountData` cannot be read or written unless the parent `/users/{userId}` document exists and its `uid` equals `request.auth.uid`.
2. Only authenticated users with verified emails (`request.auth.token.email_verified == true`) matching `{userId}` can access `/users/{userId}` or `/users/{userId}/private/accountData`.
3. `uid` / `ownerId` and `createdAt` are immutable after creation; `createdAt` and `updatedAt` must equal `request.time` via Firestore `serverTimestamp()`.
4. All arrays (`customVocab`, `customSlangs`, `learnedVocabIds`, `mistakes`, etc.), maps (`vocabCategoryOverrides`, `stats`), and strings are strictly typed and bounded in size.
5. List queries on `/users` and `/users/{userId}/private` are explicitly denied (`allow list: if false;`), and `/test/*` and all unknown paths fall under default-deny.

## 2. Adversarial "Dirty Dozen" Payloads (All Expected `PERMISSION_DENIED`)
1. Unauthenticated read of `/users/u1/private/accountData`.
2. Cross-user read (`uid: "u2"` reading `/users/u1/private/accountData`).
3. Unverified email user (`email_verified: false`) attempting `create` on `/users/u1`.
4. Identity spoofing (`uid: "u2"` creating `/users/u1` or `/users/u1/private/accountData` with `ownerId: "u1"`).
5. Shadow field injection (`isAdmin: true` or `role: "admin"`) on `create` or `update`.
6. Timestamp tampering (`createdAt` or `updatedAt` forged as client timestamp instead of `request.time`).
7. Immutable `createdAt` or `ownerId` mutation during `update`.
8. Oversized document ID (`userId` > 128 chars or invalid chars `../bad`).
9. Orphaned private document write on `/users/u1/private/accountData` before `/users/u1` exists.
10. Arbitrary subcollection doc ID (`/users/u1/private/otherDoc`) instead of `accountData`.
11. Type/value poisoning (`stats.xp: -50`, `theme: "invalid"`, `customVocab: "not-a-list"`, or `playbackRate: 99`).
12. Collection list scraping (`list` query on `/users` or `/users/u1/private`).
