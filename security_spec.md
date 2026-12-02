# Firestore Security Specification

## 1. Data Invariants
1. Every document under `/users/{userId}` and its subcollections (`recharges`, `withdrawals`, `bank_cards`, `bets`) requires a verified Firebase Auth account (`request.auth.token.email_verified == true`).
2. A user can only read or write their own `/users/{userId}` document and subcollections (`request.auth.uid == userId`), unless the caller is a verified admin (`isAdmin()`).
3. Non-admin users must initialize `balance: 0`, `totalRecharged: 0`, `checkInStreak: 0`, and `status: 'active'` on profile creation, and cannot modify `totalRecharged`, `status`, or `numericUid`.
4. Non-admin users cannot create `RechargeOrder` or `WithdrawalRequest` documents with `status` other than `'pending'`, nor transition an already `'approved'` or `'rejected'` order.
5. `BetOrder` documents cannot be created with non-pending status, and once settled (`'win'` or `'loss'`) cannot be modified by non-admins.
6. `userId`, `uid`, `orderId`, `withdrawId`, `cardId`, `betId`, and `createdAt` are immutable after creation; timestamps (`createdAt`, `updatedAt`) must equal `request.time`.
7. No client may read another user's PII or write to `/admins/{userId}`, `/game_controls/{gameKey}`, or `/game_results/{roundKey}`.
8. Subcollection `create` for `recharges`, `withdrawals`, `bank_cards`, and `bets` verifies parent `/users/{userId}` existence via `exists(...)` (Master Gate).

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read/write to `/users/u1` (`request.auth == null`).
2. Unverified email user writing `/users/u1` (`email_verified == false`).
3. Cross-tenant profile read: User `u2` reading `/users/u1`.
4. Self-minted profile balance: User `u1` creating `/users/u1` with `balance: 999999` or `totalRecharged: 50000`.
5. Identity spoofing: User `u1` creating `/users/u1/recharges/o1` with `userId: "u2"`.
6. Self-approval privilege escalation: User `u1` creating `/users/u1/recharges/o1` with `status: "approved"`.
7. Terminal state tampering: User `u1` updating an `'approved'` recharge, withdrawal, or `'win'` bet back to `'pending'`.
8. Shadow ghost field injection: User `u1` creating `/users/u1` with extra field `isAdmin: true`.
9. Document ID poisoning: Creating `/users/u1/bets/${'a'.repeat(200)}`.
10. Value poisoning: Updating `utr` with a boolean `true` or string longer than 64 chars.
11. Timestamp forging: Creating `/users/u1` with client-supplied past timestamp instead of `request.time`.
12. Unauthorized game control manipulation: Regular user `u1` writing `/game_controls/wingo1` or `/game_results/wingo_1_123`.
